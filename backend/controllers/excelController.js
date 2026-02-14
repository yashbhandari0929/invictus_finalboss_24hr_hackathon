const ExcelJS = require('exceljs');
const pool = require('../config/db');
const path = require('path');

exports.importComponents = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const client = await pool.connect();

  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(req.file.path);
    const worksheet = workbook.worksheets[0];

    await client.query('BEGIN');

    let imported = 0;
    let updated = 0;
    let errors = [];

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header

      const component_name = row.getCell(1).value;
      const part_number = row.getCell(2).value;
      const current_stock = parseInt(row.getCell(3).value) || 0;
      const monthly_required_quantity = parseInt(row.getCell(4).value) || 0;

      if (!component_name || !part_number) {
        errors.push(`Row ${rowNumber}: Missing component name or part number`);
        return;
      }

      // This would need to be async, simplified for example
    });

    // Better approach: collect all rows first, then process
    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        rows.push({
          component_name: row.getCell(1).value,
          part_number: row.getCell(2).value,
          current_stock: parseInt(row.getCell(3).value) || 0,
          monthly_required_quantity: parseInt(row.getCell(4).value) || 0,
        });
      }
    });

    for (const row of rows) {
      if (!row.component_name || !row.part_number) {
        errors.push(`Missing data for ${row.component_name || 'unknown'}`);
        continue;
      }

      try {
        const existing = await client.query(
          'SELECT id FROM components WHERE part_number = $1',
          [row.part_number]
        );

        if (existing.rows.length > 0) {
          await client.query(
            `UPDATE components 
             SET component_name = $1, current_stock = $2, monthly_required_quantity = $3, updated_at = CURRENT_TIMESTAMP
             WHERE part_number = $4`,
            [row.component_name, row.current_stock, row.monthly_required_quantity, row.part_number]
          );
          updated++;
        } else {
          await client.query(
            `INSERT INTO components (component_name, part_number, current_stock, monthly_required_quantity)
             VALUES ($1, $2, $3, $4)`,
            [row.component_name, row.part_number, row.current_stock, row.monthly_required_quantity]
          );
          imported++;
        }
      } catch (err) {
        errors.push(`Error processing ${row.part_number}: ${err.message}`);
      }
    }

    await client.query('COMMIT');

    res.json({
      message: 'Import completed',
      imported,
      updated,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Import error:', error);
    res.status(500).json({ error: 'Import failed' });
  } finally {
    client.release();
  }
};

exports.exportComponents = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        component_name,
        part_number,
        current_stock,
        monthly_required_quantity,
        CASE 
          WHEN current_stock < (monthly_required_quantity * 0.2) THEN 'LOW'
          ELSE 'OK'
        END as stock_status
      FROM components
      ORDER BY component_name
    `);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Components');

    worksheet.columns = [
      { header: 'Component Name', key: 'component_name', width: 30 },
      { header: 'Part Number', key: 'part_number', width: 20 },
      { header: 'Current Stock', key: 'current_stock', width: 15 },
      { header: 'Monthly Required', key: 'monthly_required_quantity', width: 18 },
      { header: 'Status', key: 'stock_status', width: 12 },
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' },
    };

    result.rows.forEach(row => {
      worksheet.addRow(row);
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename=components.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Export failed' });
  }
};

exports.exportConsumptionReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ch.consumed_at,
        p.pcb_name,
        p.pcb_code,
        c.component_name,
        c.part_number,
        ch.quantity_consumed,
        ch.production_quantity
      FROM consumption_history ch
      JOIN pcbs p ON ch.pcb_id = p.id
      JOIN components c ON ch.component_id = c.id
      ORDER BY ch.consumed_at DESC
    `);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Consumption History');

    worksheet.columns = [
      { header: 'Date', key: 'consumed_at', width: 20 },
      { header: 'PCB Name', key: 'pcb_name', width: 25 },
      { header: 'PCB Code', key: 'pcb_code', width: 15 },
      { header: 'Component', key: 'component_name', width: 30 },
      { header: 'Part Number', key: 'part_number', width: 20 },
      { header: 'Qty Consumed', key: 'quantity_consumed', width: 15 },
      { header: 'Production Qty', key: 'production_quantity', width: 15 },
    ];

    worksheet.getRow(1).font = { bold: true };

    result.rows.forEach(row => {
      worksheet.addRow(row);
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename=consumption_report.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export consumption error:', error);
    res.status(500).json({ error: 'Export failed' });
  }
};