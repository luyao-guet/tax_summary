const sqlite3 = require('sqlite3').verbose();
const path = require('path');

async function testDatabase() {
  try {
    console.log('测试数据库连接...');

    const dbPath = path.join(__dirname, 'database/invoice_analysis.db');
    console.log('数据库路径:', dbPath);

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
