// 使用DeepSeek AI生成科技公司发票数据脚本
const fs = require('fs');
const path = require('path');
const https = require('https');

// DeepSeek API配置
const DEEPSEEK_API_KEY = 'sk-5b4b2bc1145c46f19f26f0fd90fb1771';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';

// 调用DeepSeek API
function callDeepSeekAPI(prompt, systemPrompt = "You are a helpful assistant that generates realistic business data.") {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: prompt
        }
      ],
      stream: false,
      temperature: 0.7
    });

    const options = {
      hostname: 'api.deepseek.com',
      port: 443,
      path: '/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';

      res.on('data', (chunk) => {
        body += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.error) {
            reject(new Error(response.error.message));
          } else {
            resolve(response.choices[0].message.content);
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(data);
    req.end();
  });
}

// 生成供应商数据
async function generateSuppliers() {
  const prompt = `请为一家30人规模的科技公司生成15家真实的供应商信息。
要求：
1. 包含IT设备供应商、软件供应商、办公用品供应商、服务供应商等类型
2. 每家供应商包含：公司名称、统一社会信用代码、供应商类型
3. 统一社会信用代码要符合中国企业代码格式
4. 公司名称要真实且多样化
5. 以JSON格式返回，格式如下：
[
  {
    "name": "公司名称",
    "taxId": "统一社会信用代码",
    "type": "供应商类型"
  }
]`;

  console.log('正在生成供应商数据...');
  const response = await callDeepSeekAPI(prompt);

  try {
    // 尝试提取JSON内容
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/\[[\s\S]*\]/);
    const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : response;
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('解析供应商数据失败:', error);
    console.log('AI响应:', response);
    throw error;
  }
}

// 生成客户数据
async function generateCustomers() {
  const prompt = `请为一家30人规模的科技公司生成12家真实的企业客户信息。
要求：
1. 包含各类行业客户：互联网、科技、制造、金融、医疗等
2. 每家客户包含：公司名称、统一社会信用代码、客户类型
3. 统一社会信用代码要符合中国企业代码格式
4. 公司名称要真实且多样化
5. 以JSON格式返回，格式如下：
[
  {
    "name": "公司名称",
    "taxId": "统一社会信用代码",
    "type": "客户类型"
  }
]`;

  console.log('正在生成客户数据...');
  const response = await callDeepSeekAPI(prompt);

  try {
    // 尝试提取JSON内容
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/\[[\s\S]*\]/);
    const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : response;
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('解析客户数据失败:', error);
    console.log('AI响应:', response);
    throw error;
  }
}

// 生成产品和服务数据
async function generateProducts() {
  const prompt = `请为一家科技公司生成20种真实的产品和服务信息。
要求：
1. 包含软件产品、技术服务、硬件设备、咨询服务等
2. 每种产品包含：项目名称、规格型号、单位、适用税率
3. 税率要符合中国增值税规定（6%、13%等）
4. 以JSON格式返回，格式如下：
[
  {
    "name": "产品名称",
    "specification": "规格型号（可为空）",
    "unit": "计量单位",
    "taxRate": 0.06
  }
]`;

  console.log('正在生成产品数据...');
  const response = await callDeepSeekAPI(prompt);

  try {
    // 尝试提取JSON内容
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/\[[\s\S]*\]/);
    const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : response;
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('解析产品数据失败:', error);
    console.log('AI响应:', response);
    throw error;
  }
}

// 生成发票数据
function generateInvoiceData(suppliers, customers, products) {
  console.log('正在生成发票数据...');

  const invoices = [];
  const currentDate = new Date();
  const startDate = new Date('2024-01-01');
  const endDate = new Date('2024-12-31');

  let invoiceSequence = 1000;

  // 生成采购发票（180张）
  for (let i = 0; i < 180; i++) {
    const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];
    const product = products[Math.floor(Math.random() * products.length)];

    // 根据供应商类型设置金额范围
    let amount;
    switch (supplier.type) {
      case 'IT设备':
        amount = Math.floor(Math.random() * 45000) + 5000; // 5000-50000
        break;
      case '软件':
        amount = Math.floor(Math.random() * 15000) + 2000; // 2000-17000
        break;
      case '办公用品':
        amount = Math.floor(Math.random() * 4000) + 500; // 500-4500
        break;
      default:
        amount = Math.floor(Math.random() * 8000) + 1000; // 1000-9000
    }

    const taxAmount = Math.round(amount * product.taxRate * 100) / 100;
    const totalAmount = amount + taxAmount;

    // 随机日期
    const randomTime = startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime());
    const issueDate = new Date(randomTime).toISOString().split('T')[0];

    const invoice = {
      invoice_type: '电子发票',
      invoice_number: `DZ${issueDate.replace(/-/g, '').slice(2)}${String(invoiceSequence++).padStart(8, '0')}`,
      issue_date: issueDate,
      buyer_name: '深圳创新科技有限公司',
      buyer_tax_id: '91440300MA5K8N7X8U',
      seller_name: supplier.name,
      seller_tax_id: supplier.taxId,
      total_amount: totalAmount,
      total_amount_chinese: numberToChinese(totalAmount),
      tax_amount: taxAmount,
      remarks: `采购${product.name}`,
      issuer: '系统开票',
      details: [{
        item_name: product.name,
        specification: product.specification || '',
        unit: product.unit,
        quantity: 1,
        unit_price: amount,
        amount: amount,
        tax_rate: product.taxRate,
        tax_amount: taxAmount
      }]
    };

    invoices.push(invoice);
  }

  // 生成销售发票（195张，目标收入1000万元）
  const targetRevenue = 10000000; // 1000万元
  let currentRevenue = 0;

  for (let i = 0; i < 195; i++) {
    const customer = customers[Math.floor(Math.random() * customers.length)];
    const product = products[Math.floor(Math.random() * products.length)];

    // 根据客户类型和产品设置金额范围
    let amount;
    if (customer.type === '企业客户') {
      switch (product.name.toLowerCase()) {
        case product.name.includes('软件') || product.name.includes('平台'):
          amount = Math.floor(Math.random() * 80000) + 20000; // 20000-100000
          break;
        case product.name.includes('云服务'):
          amount = Math.floor(Math.random() * 150000) + 50000; // 50000-200000
          break;
        case product.name.includes('开发') || product.name.includes('定制'):
          amount = Math.floor(Math.random() * 120000) + 30000; // 30000-150000
          break;
        default:
          amount = Math.floor(Math.random() * 40000) + 5000; // 5000-45000
      }
    } else {
      amount = Math.floor(Math.random() * 15000) + 3000; // 3000-18000
    }

    // 确保不超过目标收入
    if (currentRevenue + amount > targetRevenue * 1.1) {
      amount = (targetRevenue * 1.1) - currentRevenue;
    }

    const taxAmount = Math.round(amount * product.taxRate * 100) / 100;
    const totalAmount = amount + taxAmount;

    // 随机日期
    const randomTime = startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime());
    const issueDate = new Date(randomTime).toISOString().split('T')[0];

    const invoice = {
      invoice_type: '增值税专用发票',
      invoice_number: `ZZ${issueDate.replace(/-/g, '').slice(2)}${String(invoiceSequence++).padStart(8, '0')}`,
      issue_date: issueDate,
      buyer_name: customer.name,
      buyer_tax_id: customer.taxId,
      seller_name: '深圳创新科技有限公司',
      seller_tax_id: '91440300MA5K8N7X8U',
      total_amount: totalAmount,
      total_amount_chinese: numberToChinese(totalAmount),
      tax_amount: taxAmount,
      remarks: `销售${product.name}`,
      issuer: '系统开票',
      details: [{
        item_name: product.name,
        specification: product.specification || '',
        unit: product.unit,
        quantity: 1,
        unit_price: amount,
        amount: amount,
        tax_rate: product.taxRate,
        tax_amount: taxAmount
      }]
    };

    invoices.push(invoice);
    currentRevenue += totalAmount;

    if (currentRevenue >= targetRevenue) break;
  }

  return invoices;
}

// 数字转中文
function numberToChinese(num) {
  const cnNums = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const cnIntRadice = ['', '拾', '佰', '仟'];
  const cnIntUnits = ['', '万', '亿', '兆'];
  const cnDecUnits = ['角', '分', '毫', '厘'];

  function toChinese(num) {
    let integerPart = Math.floor(num);
    let decimalPart = Math.round((num - integerPart) * 100);

    let chineseStr = '';
    let unitPos = 0;
    let zeroCount = 0;

    while (integerPart > 0) {
      let pos = integerPart % 10;
      if (pos === 0) {
        zeroCount++;
      } else {
        if (zeroCount > 0) {
          chineseStr = '零' + chineseStr;
          zeroCount = 0;
        }
        chineseStr = cnNums[pos] + cnIntRadice[unitPos % 4] + chineseStr;
      }
      integerPart = Math.floor(integerPart / 10);
      unitPos++;

      if (unitPos % 4 === 0 && integerPart > 0) {
        chineseStr = cnIntUnits[unitPos / 4] + chineseStr;
      }
    }

    if (decimalPart > 0) {
      chineseStr += '元';
      let decStr = '';
      let decPos = 0;
      while (decimalPart > 0) {
        let pos = decimalPart % 10;
        decStr = cnNums[pos] + cnDecUnits[decPos] + decStr;
        decimalPart = Math.floor(decimalPart / 10);
        decPos++;
      }
      chineseStr += decStr;
    } else {
      chineseStr += '元整';
    }

    return chineseStr;
  }

  return toChinese(num);
}

// 生成Excel格式数据
function generateExcelData(invoices) {
  const headers = [
    '发票类型', '发票号码', '开票日期', '购买方名称', '购买方税号',
    '销售方名称', '销售方税号', '价税合计', '价税合计大写', '税额合计',
    '备注', '开票人', '项目名称', '规格型号', '单位', '数量',
    '单价', '金额', '税率', '税额'
  ];

  const rows = [headers];

  invoices.forEach(invoice => {
    invoice.details.forEach(detail => {
      const row = [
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
        invoice.issuer,
        detail.item_name,
        detail.specification || '',
        detail.unit,
        detail.quantity,
        detail.unit_price,
        detail.amount,
        detail.tax_rate,
        detail.tax_amount
      ];
      rows.push(row);
    });
  });

  return rows;
}

// 主函数
async function main() {
  try {
    console.log('🚀 开始使用DeepSeek AI生成科技公司发票数据...\n');

    // 生成基础数据
    const suppliers = await generateSuppliers();
    const customers = await generateCustomers();
    const products = await generateProducts();

    console.log(`✅ 生成完成:`);
    console.log(`   供应商: ${suppliers.length} 家`);
    console.log(`   客户: ${customers.length} 家`);
    console.log(`   产品: ${products.length} 种\n`);

    // 生成发票数据
    const invoices = generateInvoiceData(suppliers, customers, products);

    // 计算统计信息
    const procurementInvoices = invoices.filter(inv => inv.buyer_name === '深圳创新科技有限公司');
    const salesInvoices = invoices.filter(inv => inv.seller_name === '深圳创新科技有限公司');

    const procurementTotal = procurementInvoices.reduce((sum, inv) => sum + inv.total_amount, 0);
    const salesTotal = salesInvoices.reduce((sum, inv) => sum + inv.total_amount, 0);

    console.log(`📊 数据统计:`);
    console.log(`   采购发票: ${procurementInvoices.length} 张，总金额: ¥${procurementTotal.toLocaleString()}`);
    console.log(`   销售发票: ${salesInvoices.length} 张，总金额: ¥${salesTotal.toLocaleString()}`);
    console.log(`   净利润: ¥${(salesTotal - procurementTotal).toLocaleString()}\n`);

    // 生成Excel数据
    console.log('📄 生成Excel格式数据...');
    const excelData = generateExcelData(invoices);

    // 保存为CSV文件
    const csvContent = excelData.map(row =>
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');

    fs.writeFileSync('科技公司发票数据_AI.csv', '\ufeff' + csvContent, 'utf8');
    console.log('✅ 已保存: 科技公司发票数据_AI.csv');

    // 保存为JSON格式
    const jsonData = invoices.map(invoice => ({
      ...invoice,
      issue_date: invoice.issue_date,
      total_amount: parseFloat(invoice.total_amount.toFixed(2)),
      tax_amount: parseFloat(invoice.tax_amount.toFixed(2)),
      details: invoice.details.map(detail => ({
        ...detail,
        quantity: parseFloat(detail.quantity.toFixed(2)),
        unit_price: parseFloat(detail.unit_price.toFixed(2)),
        amount: parseFloat(detail.amount.toFixed(2)),
        tax_rate: parseFloat(detail.tax_rate.toFixed(4)),
        tax_amount: parseFloat(detail.tax_amount.toFixed(2))
      }))
    }));

    fs.writeFileSync('科技公司发票数据_AI.json', JSON.stringify(jsonData, null, 2), 'utf8');
    console.log('✅ 已保存: 科技公司发票数据_AI.json');

    // 保存基础数据
    const baseData = { suppliers, customers, products };
    fs.writeFileSync('基础数据_AI.json', JSON.stringify(baseData, null, 2), 'utf8');
    console.log('✅ 已保存: 基础数据_AI.json');

    console.log('\n🎉 AI数据生成完成！');

  } catch (error) {
    console.error('❌ 生成失败:', error.message);
    process.exit(1);
  }
}

// 运行主函数
main();

