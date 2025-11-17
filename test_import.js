const fs = require('fs');
const path = require('path');

async function testImport() {
  try {
    console.log('开始测试JSON导入...');

    // 读取JSON文件
    const filePath = path.join(__dirname, '科技公司发票数据.json');
    console.log('文件路径:', filePath);

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    console.log('文件内容长度:', fileContent.length);

    const invoices = JSON.parse(fileContent);
    console.log('解析后的发票数量:', invoices.length);

    if (!Array.isArray(invoices)) {
      throw new Error('JSON不是数组格式');
    }

    // 检查前几个发票的数据结构
    for (let i = 0; i < Math.min(3, invoices.length); i++) {
      const invoice = invoices[i];
      console.log(`发票 ${i} 数据结构:`, {
        invoice_number: invoice.invoice_number,
        invoice_type: invoice.invoice_type,
        buyer_name: invoice.buyer_name,
        seller_name: invoice.seller_name,
        total_amount: invoice.total_amount,
        details_count: invoice.details ? invoice.details.length : 0
      });
    }

    console.log('JSON格式验证通过');

  } catch (error) {
    console.error('测试失败:', error);
  }
}

testImport();
