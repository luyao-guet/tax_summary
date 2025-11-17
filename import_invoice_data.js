// 导入发票数据到数据库
const fs = require('fs');
const path = require('path');
const sqlite3 = require('./backend/node_modules/sqlite3').verbose();

// 数据库路径
const dbPath = path.join(__dirname, 'backend/database/invoice_analysis.db');

console.log('开始导入发票数据...');

// 读取JSON数据
const invoiceData = JSON.parse(fs.readFileSync('科技公司发票数据_AI.json', 'utf8'));
console.log(`读取到 ${invoiceData.length} 条发票记录`);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
    process.exit(1);
  } else {
    console.log('✅ 数据库连接成功');
  }
});

let importedCount = 0;
let errorCount = 0;

// 清空现有数据
function clearExistingData() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('DELETE FROM invoice_details', (err) => {
        if (err) {
          reject(err);
          return;
        }
        db.run('DELETE FROM invoices', (err) => {
          if (err) {
            reject(err);
          } else {
            console.log('✅ 已清空现有数据');
            resolve();
          }
        });
      });
    });
  });
}

// 导入发票数据
function importInvoices() {
  return new Promise((resolve, reject) => {
    let completed = 0;

    invoiceData.forEach((invoice, index) => {
      // 插入主表
      db.run(`
        INSERT OR REPLACE INTO invoices (
          invoice_type, invoice_number, issue_date, buyer_name, buyer_tax_id,
          seller_name, seller_tax_id, total_amount, total_amount_chinese,
          tax_amount, remarks, issuer
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        invoice.invoice_type,
        invoice.invoice_number,
        invoice.issue_date,
        invoice.buyer_name,
        invoice.buyer_tax_id,
        invoice.seller_name,
        invoice.seller_tax_id,
        invoice.total_amount,
        invoice.total_amount_chinese,
        invoice.tax_amount,
        invoice.remarks,
        invoice.issuer
      ], function(err) {
        if (err) {
          console.error(`插入发票失败 (${invoice.invoice_number}):`, err.message);
          errorCount++;
          completed++;
          if (completed === invoiceData.length) {
            resolve();
          }
          return;
        }

        const invoiceId = this.lastID;

        // 插入明细表
        let detailCompleted = 0;
        invoice.details.forEach(detail => {
          db.run(`
            INSERT OR REPLACE INTO invoice_details (
              invoice_id, item_name, specification, unit, quantity,
              unit_price, amount, tax_rate, tax_amount
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            invoiceId,
            detail.item_name,
            detail.specification || '',
            detail.unit,
            detail.quantity,
            detail.unit_price,
            detail.amount,
            detail.tax_rate,
            detail.tax_amount
          ], function(err) {
            if (err) {
              console.error(`插入明细失败 (${invoice.invoice_number}):`, err.message);
              errorCount++;
            }

            detailCompleted++;
            if (detailCompleted === invoice.details.length) {
              importedCount++;

              if ((index + 1) % 50 === 0) {
                console.log(`已导入 ${index + 1} 条记录...`);
              }

              completed++;
              if (completed === invoiceData.length) {
                resolve();
              }
            }
          });
        });
      });
    });
  });
}

// 验证导入结果
function verifyImport() {
  return new Promise((resolve) => {
    db.get('SELECT COUNT(*) as count FROM invoices', (err, row) => {
      if (err) {
        console.error('验证查询失败:', err.message);
      } else {
        console.log(`数据库中现有发票记录: ${row.count} 条`);
      }
      resolve();
    });
  });
}

// 主函数
async function main() {
  try {
    console.log('正在清空现有数据...');
    await clearExistingData();

    console.log('正在导入新的发票数据...');
    await importInvoices();
    await verifyImport();

    console.log('\n🎉 导入完成！');
    console.log(`✅ 成功导入: ${importedCount} 条`);
    if (errorCount > 0) {
      console.log(`❌ 导入失败: ${errorCount} 条`);
    }

    // 计算统计信息
    db.all(`
      SELECT
        SUM(CASE WHEN seller_name = '深圳创新科技有限公司' THEN total_amount ELSE 0 END) as sales_total,
        SUM(CASE WHEN buyer_name = '深圳创新科技有限公司' THEN total_amount ELSE 0 END) as procurement_total,
        COUNT(CASE WHEN seller_name = '深圳创新科技有限公司' THEN 1 END) as sales_count,
        COUNT(CASE WHEN buyer_name = '深圳创新科技有限公司' THEN 1 END) as procurement_count
      FROM invoices
    `, (err, rows) => {
      if (!err && rows.length > 0) {
        const stats = rows[0];
        console.log('\n📊 数据统计:');
        console.log(`销售发票: ${stats.sales_count} 张，总金额: ${stats.sales_total?.toLocaleString() || 0} 元`);
        console.log(`采购发票: ${stats.procurement_count} 张，总金额: ${stats.procurement_total?.toLocaleString() || 0} 元`);
        console.log(`净利润: ${(stats.sales_total - stats.procurement_total).toLocaleString()} 元`);
      }

      db.close((err) => {
        if (err) {
          console.error('关闭数据库连接失败:', err.message);
        } else {
          console.log('数据库连接已关闭');
        }
      });
    });

  } catch (error) {
    console.error('导入过程出错:', error);
    db.run('ROLLBACK');
    db.close();
  }
}

// 运行主函数
main();
