const sqlite3 = require('sqlite3').verbose();
const path = require('path');

async function testStats() {
  try {
    const dbPath = path.join(__dirname, 'database/invoice_analysis.db');
    const db = new sqlite3.Database(dbPath);

    const stats = await new Promise((resolve, reject) => {
      db.all(`
        SELECT
          COUNT(*) as totalInvoices,
          SUM(total_amount) as totalAmount,
          COUNT(DISTINCT buyer_name) as totalBuyers,
          COUNT(DISTINCT seller_name) as totalSellers,
          AVG(total_amount) as avgAmount,
          MAX(total_amount) as maxAmount,
          MIN(total_amount) as minAmount
        FROM invoices
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    console.log('统计结果:', stats);
    console.log('第一行数据:', stats[0]);

    db.close();

  } catch (error) {
    console.error('统计测试失败:', error);
  }
}

testStats();
