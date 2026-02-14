const pool = require('../config/db');

exports.getAllPCBs = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, 
             json_agg(
               json_build_object(
                 'component_id', pc.component_id,
                 'component_name', c.component_name,
                 'part_number', c.part_number,
                 'quantity_required', pc.quantity_required
               )
             ) FILTER (WHERE pc.id IS NOT NULL) as components
      FROM pcbs p
      LEFT JOIN pcb_components pc ON p.id = pc.pcb_id
      LEFT JOIN components c ON pc.component_id = c.id
      GROUP BY p.id
      ORDER BY p.pcb_name
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get PCBs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getPCBById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT p.*, 
             json_agg(
               json_build_object(
                 'component_id', pc.component_id,
                 'component_name', c.component_name,
                 'part_number', c.part_number,
                 'quantity_required', pc.quantity_required
               )
             ) FILTER (WHERE pc.id IS NOT NULL) as components
      FROM pcbs p
      LEFT JOIN pcb_components pc ON p.id = pc.pcb_id
      LEFT JOIN components c ON pc.component_id = c.id
      WHERE p.id = $1
      GROUP BY p.id
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'PCB not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get PCB error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.createPCB = async (req, res) => {
  const { pcb_name, pcb_code, description, components } = req.body;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const pcbResult = await client.query(
      'INSERT INTO pcbs (pcb_name, pcb_code, description) VALUES ($1, $2, $3) RETURNING *',
      [pcb_name, pcb_code, description]
    );

    const pcbId = pcbResult.rows[0].id;

    if (components && components.length > 0) {
      for (const comp of components) {
        await client.query(
          'INSERT INTO pcb_components (pcb_id, component_id, quantity_required) VALUES ($1, $2, $3)',
          [pcbId, comp.component_id, comp.quantity_required]
        );
      }
    }

    await client.query('COMMIT');

    const newPCB = await pool.query(`
      SELECT p.*, 
             json_agg(
               json_build_object(
                 'component_id', pc.component_id,
                 'component_name', c.component_name,
                 'part_number', c.part_number,
                 'quantity_required', pc.quantity_required
               )
             ) FILTER (WHERE pc.id IS NOT NULL) as components
      FROM pcbs p
      LEFT JOIN pcb_components pc ON p.id = pc.pcb_id
      LEFT JOIN components c ON pc.component_id = c.id
      WHERE p.id = $1
      GROUP BY p.id
    `, [pcbId]);

    res.status(201).json(newPCB.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') {
      return res.status(400).json({ error: 'PCB code already exists' });
    }
    console.error('Create PCB error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
};

exports.updatePCB = async (req, res) => {
  const { id } = req.params;
  const { pcb_name, pcb_code, description, components } = req.body;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const pcbResult = await client.query(
      'UPDATE pcbs SET pcb_name = $1, pcb_code = $2, description = $3 WHERE id = $4 RETURNING *',
      [pcb_name, pcb_code, description, id]
    );

    if (pcbResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'PCB not found' });
    }

    await client.query('DELETE FROM pcb_components WHERE pcb_id = $1', [id]);

    if (components && components.length > 0) {
      for (const comp of components) {
        await client.query(
          'INSERT INTO pcb_components (pcb_id, component_id, quantity_required) VALUES ($1, $2, $3)',
          [id, comp.component_id, comp.quantity_required]
        );
      }
    }

    await client.query('COMMIT');

    const updatedPCB = await pool.query(`
      SELECT p.*, 
             json_agg(
               json_build_object(
                 'component_id', pc.component_id,
                 'component_name', c.component_name,
                 'part_number', c.part_number,
                 'quantity_required', pc.quantity_required
               )
             ) FILTER (WHERE pc.id IS NOT NULL) as components
      FROM pcbs p
      LEFT JOIN pcb_components pc ON p.id = pc.pcb_id
      LEFT JOIN components c ON pc.component_id = c.id
      WHERE p.id = $1
      GROUP BY p.id
    `, [id]);

    res.json(updatedPCB.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update PCB error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
};

exports.deletePCB = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM pcbs WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'PCB not found' });
    }

    res.json({ message: 'PCB deleted successfully' });
  } catch (error) {
    console.error('Delete PCB error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};