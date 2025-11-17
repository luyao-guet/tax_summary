// 重新导入富化后的发票数据到数据库
const fs = require('fs');
const path = require('path');
const sqlite3 = require('./backend/node_modules/sqlite3').verbose();

// 数据库路径
const dbPath = path.join(__dirname, 'backend/database/invoice_analysis.db');

console.log('开始重新导入富化后的发票数据...');

// 读取富化后的完整数据
const enrichedData = JSON.parse(fs.readFileSync('科技公司发票数据_完整.json', 'utf8'));
const invoiceData = enrichedData.invoices; // 提取发票数据部分

console.log(`读取到 ${invoiceData.length} 条富化后的发票记录`);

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
      // 清空所有相关表
      db.run('DELETE FROM invoice_details', (err) => {
        if (err) {
          reject(err);
          return;
        }
        db.run('DELETE FROM invoices', (err) => {
          if (err) {
            reject(err);
            return;
          }
          db.run('DELETE FROM analysis_results', (err) => {
            if (err) {
              reject(err);
              return;
            }
            console.log('✅ 已清空现有数据');
            resolve();
          });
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
        const details = invoice.details || [];

        if (details.length === 0) {
          importedCount++;
          completed++;
          if (completed === invoiceData.length) {
            resolve();
          }
          return;
        }

        details.forEach(detail => {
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
            if (detailCompleted === details.length) {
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

// 计算统计信息
function calculateStats() {
  return new Promise((resolve) => {
    db.all(`
      SELECT
        SUM(CASE WHEN buyer_name = '深圳创新科技有限公司' THEN total_amount ELSE 0 END) as sales_total,
        SUM(CASE WHEN buyer_name = '深圳创新科技有限公司' THEN tax_amount ELSE 0 END) as sales_tax_total,
        SUM(CASE WHEN seller_name = '深圳创新科技有限公司' THEN total_amount ELSE 0 END) as procurement_total,
        SUM(CASE WHEN seller_name = '深圳创新科技有限公司' THEN tax_amount ELSE 0 END) as procurement_tax_total,
        COUNT(CASE WHEN buyer_name = '深圳创新科技有限公司' THEN 1 END) as sales_count,
        COUNT(CASE WHEN seller_name = '深圳创新科技有限公司' THEN 1 END) as procurement_count,
        COUNT(DISTINCT CASE WHEN buyer_name = '深圳创新科技有限公司' THEN seller_name END) as customer_count,
        COUNT(DISTINCT CASE WHEN seller_name = '深圳创新科技有限公司' THEN buyer_name END) as supplier_count
      FROM invoices
    `, (err, rows) => {
      if (!err && rows.length > 0) {
        const stats = rows[0];
        console.log('\n📊 数据统计:');
        console.log(`销售发票: ${stats.sales_count} 张，总金额: ${(stats.sales_total || 0).toLocaleString()} 元，税额: ${(stats.sales_tax_total || 0).toLocaleString()} 元`);
        console.log(`采购发票: ${stats.procurement_count} 张，总金额: ${(stats.procurement_total || 0).toLocaleString()} 元，税额: ${(stats.procurement_tax_total || 0).toLocaleString()} 元`);
        console.log(`客户数量: ${stats.customer_count}`);
        console.log(`供应商数量: ${stats.supplier_count}`);

        const profit = (stats.sales_total || 0) - (stats.procurement_total || 0);
        console.log(`净利润: ${profit.toLocaleString()} 元`);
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

    console.log('正在导入富化后的发票数据...');
    await importInvoices();
    await verifyImport();
    await calculateStats();

    console.log('\n🎉 重新导入完成！');
    console.log(`✅ 成功导入: ${importedCount} 条`);
    if (errorCount > 0) {
      console.log(`❌ 导入失败: ${errorCount} 条`);
    }

    db.close((err) => {
      if (err) {
        console.error('关闭数据库连接失败:', err.message);
      } else {
        console.log('数据库连接已关闭');
      }
    });

  } catch (error) {
    console.error('导入过程出错:', error);
    db.close();
  }
}

// 运行主函数
main();
