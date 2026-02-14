const pool = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalComponents = await pool.query('SELECT COUNT(*) FROM components');
    
    const lowStockComponents = await pool.query(`
      SELECT COUNT(*) FROM components
      WHERE current_stock < (monthly_required_quantity * 0.2)
    `);

    const totalPCBs = await pool.query('SELECT COUNT(*) FROM pcbs');

    const recentProduction = await pool.query(`
      SELECT COUNT(DISTINCT pcb_id) FROM consumption_history
      WHERE consumed_at > NOW() - INTERVAL '7 days'
    `);

    res.json({
      totalComponents: parseInt(totalComponents.rows[0].count),
      lowStockComponents: parseInt(lowStockComponents.rows[0].count),
      totalPCBs: parseInt(totalPCBs.rows[0].count),
      recentProduction: parseInt(recentProduction.rows[0].count),
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getTopConsumedComponents = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.id,
        c.component_name,
        c.part_number,
        c.current_stock,
        SUM(ch.quantity_consumed) as total_consumed
      FROM components c
      LEFT JOIN consumption_history ch ON c.id = ch.component_id
      GROUP BY c.id, c.component_name, c.part_number, c.current_stock
      ORDER BY total_consumed DESC NULLS LAST
      LIMIT 10
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get top consumed components error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getLowStockComponents = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.*,
        (c.monthly_required_quantity * 0.2) as threshold
      FROM components c
      WHERE c.current_stock < (c.monthly_required_quantity * 0.2)
      ORDER BY (c.current_stock::float / NULLIF(c.monthly_required_quantity, 0)) ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get low stock components error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getComponentConsumption = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.component_name,
        c.part_number,
        SUM(ch.quantity_consumed) as total_consumed,
        COUNT(ch.id) as consumption_count
      FROM components c
      LEFT JOIN consumption_history ch ON c.id = ch.component_id
      GROUP BY c.id, c.component_name, c.part_number
      ORDER BY total_consumed DESC NULLS LAST
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get component consumption error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getProcurementTriggers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        pt.*,
        c.component_name,
        c.part_number,
        c.current_stock as latest_stock
      FROM procurement_triggers pt
      JOIN components c ON pt.component_id = c.id
      ORDER BY pt.triggered_at DESC
      LIMIT 50
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get procurement triggers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};