const pool = require('../config/db');

exports.recordProduction = async (req, res) => {
  const { pcb_id, quantity_produced } = req.body;

  if (!pcb_id || !quantity_produced || quantity_produced <= 0) {
    return res.status(400).json({ error: 'Invalid production data' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Get PCB components
    const pcbComponents = await client.query(`
      SELECT pc.component_id, pc.quantity_required, c.component_name, c.part_number, c.current_stock
      FROM pcb_components pc
      JOIN components c ON pc.component_id = c.id
      WHERE pc.pcb_id = $1
    `, [pcb_id]);

    if (pcbComponents.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'PCB or components not found' });
    }

    // Check if sufficient stock exists for all components
    const insufficientComponents = [];
    for (const comp of pcbComponents.rows) {
      const requiredQty = comp.quantity_required * quantity_produced;
      if (comp.current_stock < requiredQty) {
        insufficientComponents.push({
          component_name: comp.component_name,
          part_number: comp.part_number,
          required: requiredQty,
          available: comp.current_stock,
        });
      }
    }

    if (insufficientComponents.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'Insufficient stock',
        insufficientComponents,
      });
    }

    // Deduct stock and record consumption
    for (const comp of pcbComponents.rows) {
      const qtyToDeduct = comp.quantity_required * quantity_produced;

      // Update component stock
      await client.query(
        'UPDATE components SET current_stock = current_stock - $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [qtyToDeduct, comp.component_id]
      );

      // Record consumption history
      await client.query(
        `INSERT INTO consumption_history (pcb_id, component_id, quantity_consumed, production_quantity)
         VALUES ($1, $2, $3, $4)`,
        [pcb_id, comp.component_id, qtyToDeduct, quantity_produced]
      );

      // Check for low stock and create procurement trigger
      const updatedComponent = await client.query(
        'SELECT current_stock, monthly_required_quantity FROM components WHERE id = $1',
        [comp.component_id]
      );

      const { current_stock, monthly_required_quantity } = updatedComponent.rows[0];
      const threshold = monthly_required_quantity * 0.2;

      if (current_stock < threshold) {
        await client.query(
          `INSERT INTO procurement_triggers (component_id, current_stock, monthly_required, status)
           VALUES ($1, $2, $3, 'pending')`,
          [comp.component_id, current_stock, monthly_required_quantity]
        );
      }
    }

    await client.query('COMMIT');

    res.json({
      message: 'Production recorded successfully',
      pcb_id,
      quantity_produced,
      components_deducted: pcbComponents.rows.length,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Production recording error:', error);
    res.status(500).json({ error: 'Server error during production recording' });
  } finally {
    client.release();
  }
};

exports.getConsumptionHistory = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ch.*,
        p.pcb_name,
        p.pcb_code,
        c.component_name,
        c.part_number
      FROM consumption_history ch
      JOIN pcbs p ON ch.pcb_id = p.id
      JOIN components c ON ch.component_id = c.id
      ORDER BY ch.consumed_at DESC
      LIMIT 100
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get consumption history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};