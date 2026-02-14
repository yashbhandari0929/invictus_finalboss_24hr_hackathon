const pool = require('../config/db');

exports.getAllComponents = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.*,
        CASE 
          WHEN c.current_stock < (c.monthly_required_quantity * 0.2) THEN true
          ELSE false
        END as is_low_stock
      FROM components c
      ORDER BY c.component_name
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get components error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getComponentById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM components WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Component not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get component error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.createComponent = async (req, res) => {
  const { component_name, part_number, current_stock, monthly_required_quantity } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO components (component_name, part_number, current_stock, monthly_required_quantity)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [component_name, part_number, current_stock || 0, monthly_required_quantity || 0]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Part number already exists' });
    }
    console.error('Create component error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateComponent = async (req, res) => {
  const { id } = req.params;
  const { component_name, part_number, current_stock, monthly_required_quantity } = req.body;

  try {
    const result = await pool.query(
      `UPDATE components 
       SET component_name = $1, part_number = $2, current_stock = $3, 
           monthly_required_quantity = $4, updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [component_name, part_number, current_stock, monthly_required_quantity, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Component not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Part number already exists' });
    }
    console.error('Update component error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteComponent = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM components WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Component not found' });
    }

    res.json({ message: 'Component deleted successfully' });
  } catch (error) {
    console.error('Delete component error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};