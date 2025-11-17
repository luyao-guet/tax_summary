// 简单测试数据库连接
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/invoice_analysis.db');

console.log('数据库路径:', dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
    process.exit(1);
  } else {
    console.log('✅ 数据库连接成功');
  }
});

db.serialize(() => {
  db.run('SELECT 1', (err) => {
    if (err) {
      console.error('数据库查询失败:', err.message);
    } else {
      console.log('✅ 数据库查询成功');
    }
    db.close();
  });
});
