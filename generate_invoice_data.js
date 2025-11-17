// 生成科技公司发票数据脚本
// 目标：一家30人左右的科技公司，年营业收入约1000万元

const fs = require('fs');
const path = require('path');

// 公司基本信息
const COMPANY_INFO = {
  name: '深圳创新科技有限公司',
  taxId: '91440300MA5K8N7X8U',
  address: '深圳市南山区高新南四道18号',
  phone: '0755-88888888',
  bank: '中国银行深圳高新支行',
  bankAccount: '1234567890123456789'
};

// 供应商数据
const SUPPLIERS = [
  // IT设备供应商
  { name: '华为技术有限公司', taxId: '9144030071526726XG', type: 'IT设备' },
  { name: '联想（北京）有限公司', taxId: '9111000010000000X1', type: 'IT设备' },
  { name: '戴尔（中国）有限公司', taxId: '91310000134900000L', type: 'IT设备' },
  { name: '京东世纪贸易有限公司', taxId: '91310105670837169G', type: 'IT设备' },

  // 软件供应商
  { name: '北京金山软件股份有限公司', taxId: '9111000010000000XG', type: '软件' },
  { name: '用友网络科技股份有限公司', taxId: '9131000010000000X1', type: '软件' },
  { name: '广州尚融网络科技有限公司', taxId: '91440101MA59W8N7X8U', type: '软件' },

  // 办公用品供应商
  { name: '深圳市办公用品有限公司', taxId: '91440300MA5K8N7X8V', type: '办公用品' },
  { name: '北京办公设备有限公司', taxId: '9111000010000000X2', type: '办公用品' },

  // 服务供应商
  { name: '深圳市物业服务有限公司', taxId: '91440300MA5K8N7X8W', type: '物业服务' },
  { name: '北京人力资源服务有限公司', taxId: '9111000010000000X3', type: '人力资源' },
  { name: '广州广告设计有限公司', taxId: '91440101MA59W8N7X8X', type: '广告服务' },
  { name: '深圳市会计师事务所', taxId: '91440300MA5K8N7X8Y', type: '财务服务' }
];

// 客户数据
const CUSTOMERS = [
  // 企业客户
  { name: '北京科技有限公司', taxId: '9111000010000000XA', type: '企业客户' },
  { name: '上海创新有限公司', taxId: '9131000010000000XB', type: '企业客户' },
  { name: '广州发展股份有限公司', taxId: '91440101MA59W8N7X8Z', type: '企业客户' },
  { name: '杭州科技有限公司', taxId: '9133000010000000XC', type: '企业客户' },
  { name: '南京软件有限公司', taxId: '9132000010000000XD', type: '企业客户' },
  { name: '成都科技有限公司', taxId: '9151000010000000XE', type: '企业客户' },
  { name: '武汉创新有限公司', taxId: '9142000010000000XF', type: '企业客户' },
  { name: '西安科技股份有限公司', taxId: '9161000010000000XG', type: '企业客户' },

  // 服务客户
  { name: '深圳中小企业服务中心', taxId: '91440300MA5K8N7X8A', type: '服务客户' },
  { name: '北京技术转移中心', taxId: '9111000010000000XH', type: '服务客户' },
  { name: '广州创新创业基地', taxId: '91440101MA59W8N7X8B', type: '服务客户' }
];

// 产品/服务明细模板
const PRODUCT_TEMPLATES = {
  // 采购产品
  procurement: [
    { name: '服务器设备', unit: '台', taxRate: 0.13 },
    { name: '办公电脑', unit: '台', taxRate: 0.13 },
    { name: '网络设备', unit: '套', taxRate: 0.13 },
    { name: '软件授权', unit: '套', taxRate: 0.06 },
    { name: '云服务费', unit: '月', taxRate: 0.06 },
    { name: '办公用品', unit: '批', taxRate: 0.13 },
    { name: '物业管理费', unit: '月', taxRate: 0.06 },
    { name: '人力资源服务费', unit: '月', taxRate: 0.06 },
    { name: '广告宣传费', unit: '次', taxRate: 0.06 },
    { name: '财务审计费', unit: '次', taxRate: 0.06 }
  ],

  // 销售产品
  sales: [
    { name: '企业管理软件', unit: '套', taxRate: 0.06 },
    { name: '数据分析平台', unit: '套', taxRate: 0.06 },
    { name: '云服务年费', unit: '年', taxRate: 0.06 },
    { name: '技术咨询服务', unit: '人天', taxRate: 0.06 },
    { name: '系统维护服务', unit: '月', taxRate: 0.06 },
    { name: '定制开发服务', unit: '项目', taxRate: 0.06 },
    { name: '培训服务', unit: '场', taxRate: 0.06 }
  ]
};

// 生成随机日期
function getRandomDate(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const randomTime = startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime());
  return new Date(randomTime).toISOString().split('T')[0];
}

// 生成发票号码
function generateInvoiceNumber(prefix = 'DZ', date, sequence) {
  const dateStr = date.replace(/-/g, '').slice(2); // 取年月日后4位
  return `${prefix}${dateStr}${String(sequence).padStart(8, '0')}`;
}

// 生成金额（正态分布）
function generateAmount(min, max, skew = 1) {
  let u = 0, v = 0;
  while(u === 0) u = Math.random();
  while(v === 0) v = Math.random();
  let num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);

  num = num / 10.0 + 0.5; // 转换为0-1范围
  if (num > 1 || num < 0) num = generateAmount(min, max, skew);
  else {
    num = Math.pow(num, skew);
    num *= max - min;
    num += min;
  }
  return Math.round(num * 100) / 100;
}

// 计算税额
function calculateTax(amount, taxRate) {
  return Math.round(amount * taxRate * 100) / 100;
}

// 生成采购发票
function generateProcurementInvoices(count) {
  const invoices = [];
  const sequenceCounter = { count: 1000 };

  for (let i = 0; i < count; i++) {
    const supplier = SUPPLIERS[Math.floor(Math.random() * SUPPLIERS.length)];
    const product = PRODUCT_TEMPLATES.procurement[Math.floor(Math.random() * PRODUCT_TEMPLATES.procurement.length)];
    const date = getRandomDate('2024-01-01', '2024-12-31');

    // 根据供应商类型设置金额范围
    let amount;
    switch (supplier.type) {
      case 'IT设备':
        amount = generateAmount(5000, 50000);
        break;
      case '软件':
        amount = generateAmount(2000, 20000);
        break;
      case '办公用品':
        amount = generateAmount(500, 5000);
        break;
      case '物业服务':
      case '人力资源':
        amount = generateAmount(2000, 10000);
        break;
      case '广告服务':
      case '财务服务':
        amount = generateAmount(1000, 8000);
        break;
      default:
        amount = generateAmount(1000, 10000);
    }

    const taxAmount = calculateTax(amount, product.taxRate);
    const totalAmount = amount + taxAmount;

    const invoice = {
      invoice_type: '电子发票',
      invoice_number: generateInvoiceNumber('DZ', date, sequenceCounter.count++),
      issue_date: date,
      buyer_name: COMPANY_INFO.name,
      buyer_tax_id: COMPANY_INFO.taxId,
      seller_name: supplier.name,
      seller_tax_id: supplier.taxId,
      total_amount: totalAmount,
      total_amount_chinese: numberToChinese(totalAmount),
      tax_amount: taxAmount,
      remarks: `采购${product.name}`,
      issuer: '系统开票',
      details: [{
        item_name: product.name,
        specification: '',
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

  return invoices;
}

// 生成销售发票
function generateSalesInvoices(targetRevenue) {
  const invoices = [];
  const sequenceCounter = { count: 2000 };
  let currentRevenue = 0;

  while (currentRevenue < targetRevenue) {
    const customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
    const product = PRODUCT_TEMPLATES.sales[Math.floor(Math.random() * PRODUCT_TEMPLATES.sales.length)];
    const date = getRandomDate('2024-01-01', '2024-12-31');

    // 根据客户类型和产品设置金额范围
    let amount;
    if (customer.type === '企业客户') {
      switch (product.name) {
        case '企业管理软件':
        case '数据分析平台':
          amount = generateAmount(20000, 100000);
          break;
        case '云服务年费':
          amount = generateAmount(50000, 200000);
          break;
        case '定制开发服务':
          amount = generateAmount(30000, 150000);
          break;
        default:
          amount = generateAmount(5000, 50000);
      }
    } else {
      // 服务客户
      amount = generateAmount(3000, 20000);
    }

    // 确保不超过目标收入
    if (currentRevenue + amount > targetRevenue * 1.1) {
      amount = (targetRevenue * 1.1) - currentRevenue;
    }

    const taxAmount = calculateTax(amount, product.taxRate);
    const totalAmount = amount + taxAmount;

    const invoice = {
      invoice_type: '增值税专用发票',
      invoice_number: generateInvoiceNumber('ZZ', date, sequenceCounter.count++),
      issue_date: date,
      buyer_name: customer.name,
      buyer_tax_id: customer.taxId,
      seller_name: COMPANY_INFO.name,
      seller_tax_id: COMPANY_INFO.taxId,
      total_amount: totalAmount,
      total_amount_chinese: numberToChinese(totalAmount),
      tax_amount: taxAmount,
      remarks: `销售${product.name}`,
      issuer: '系统开票',
      details: [{
        item_name: product.name,
        specification: '',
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

    // 如果已经接近目标，停止生成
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
function main() {
  console.log('开始生成科技公司发票数据...');

  // 生成采购发票（约150-200张，总金额约200万元）
  console.log('生成采购发票...');
  const procurementInvoices = generateProcurementInvoices(180);

  // 生成销售发票（目标收入约1000万元）
  console.log('生成销售发票...');
  const salesInvoices = generateSalesInvoices(10000000); // 1000万元

  const allInvoices = [...procurementInvoices, ...salesInvoices];

  // 计算统计信息
  const procurementTotal = procurementInvoices.reduce((sum, inv) => sum + inv.total_amount, 0);
  const salesTotal = salesInvoices.reduce((sum, inv) => sum + inv.total_amount, 0);

  console.log(`生成完成！`);
  console.log(`采购发票：${procurementInvoices.length}张，总金额：${procurementTotal.toLocaleString()}元`);
  console.log(`销售发票：${salesInvoices.length}张，总金额：${salesTotal.toLocaleString()}元`);
  console.log(`净利润：${(salesTotal - procurementTotal).toLocaleString()}元`);

  // 生成Excel数据
  console.log('生成Excel格式数据...');
  const excelData = generateExcelData(allInvoices);

  // 保存为CSV文件（Excel可以直接打开）
  const csvContent = excelData.map(row =>
    row.map(cell => `"${cell}"`).join(',')
  ).join('\n');

  fs.writeFileSync('科技公司发票数据.csv', '\ufeff' + csvContent, 'utf8');
  console.log('数据已保存到：科技公司发票数据.csv');

  // 保存为JSON格式（用于API导入）
  const jsonData = allInvoices.map(invoice => ({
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

  fs.writeFileSync('科技公司发票数据.json', JSON.stringify(jsonData, null, 2), 'utf8');
  console.log('数据已保存到：科技公司发票数据.json');
}

// 运行主函数
main();

