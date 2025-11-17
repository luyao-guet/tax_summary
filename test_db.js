const sqlite3 = require('sqlite3').verbose();
const path = require('path');

async function testDatabase() {
  try {
    console.log('测试数据库连接...');

    const dbPath = path.join(__dirname, 'backend/database/invoice_analysis.db');
    const db = new sqlite3.Database(dbPath);

    // 检查表结构
    console.log('检查表结构...');
    const tables = await new Promise((resolve, reject) => {
      db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    console.log('数据库表:', tables.map(t => t.name));

    // 检查invoices表结构
    const invoiceColumns = await new Promise((resolve, reject) => {
      db.all("PRAGMA table_info(invoices)", (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    console.log('invoices表结构:');
    invoiceColumns.forEach(col => {
      console.log(`  ${col.name}: ${col.type} ${col.notnull ? 'NOT NULL' : ''} ${col.pk ? 'PRIMARY KEY' : ''}`);
    });

    // 尝试插入一条测试数据
    console.log('尝试插入测试数据...');
    const testInvoice = {
      invoice_type: '电子发票',
      invoice_number: 'TEST001',
      issue_date: '2024-01-01',
      buyer_name: '测试购买方',
      buyer_tax_id: '123456789',
      seller_name: '测试销售方',
      seller_tax_id: '987654321',
      total_amount: 100.00,
      total_amount_chinese: '壹佰元整',
      tax_amount: 6.00,
      remarks: '测试备注',
      issuer: '测试开票人'
    };

    const result = await new Promise((resolve, reject) => {
      const sql = `INSERT INTO invoices (
        invoice_type, invoice_number, issue_date, buyer_name, buyer_tax_id,
        seller_name, seller_tax_id, total_amount, total_amount_chinese,
        tax_amount, remarks, issuer
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

      db.run(sql, [
        testInvoice.invoice_type,
        testInvoice.invoice_number,
        testInvoice.issue_date,
        testInvoice.buyer_name,
        testInvoice.buyer_tax_id,
        testInvoice.seller_name,
        testInvoice.seller_tax_id,
        testInvoice.total_amount,
        testInvoice.total_amount_chinese,
        testInvoice.tax_amount,
        testInvoice.remarks,
        testInvoice.issuer
      ], function(err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
      });
    });

    console.log('插入测试数据成功, ID:', result.lastID);

    // 检查当前数据量
    const count = await new Promise((resolve, reject) => {
      db.get("SELECT COUNT(*) as count FROM invoices", (err, row) => {
        if (err) reject(err);
        else resolve(row.count);
      });
    });

    console.log('当前发票总数:', count);

    db.close();
    console.log('数据库测试完成');

  } catch (error) {
    console.error('数据库测试失败:', error);
  }
}

testDatabase();