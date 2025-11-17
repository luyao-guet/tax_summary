const fs = require('fs');
const path = require('path');

// 读取原始发票数据
const rawDataPath = path.join(__dirname, '科技公司发票数据_AI.json');
const enrichedDataPath = path.join(__dirname, '科技公司发票数据_完整.json');

console.log('开始丰富发票数据...');

// 读取原始数据
const invoices = JSON.parse(fs.readFileSync(rawDataPath, 'utf8'));
console.log(`读取到 ${invoices.length} 条发票记录`);

// 企业基本信息
const companyBasicInfo = {
  creditCode: "91440300MA5K8N7X8U",
  taxCreditLevel: "A级",
  companyType: "有限责任公司(自然人投资或控股)",
  legalPerson: "张三",
  businessStatus: "存续",
  registeredCapital: "1000万元人民币",
  registeredAddress: "深圳市南山区科技园高新南四道18号",
  establishmentDate: "2020-01-15",
  approvalDate: "2020-01-20",
  businessTermStart: "2020-01-15",
  businessTermEnd: "2030-01-14",
  businessScope: "技术开发、技术转让、技术咨询、技术服务；计算机软件开发、销售；数据处理服务；信息系统集成服务；互联网信息服务；人工智能应用服务；企业管理咨询服务。"
};

// 区域和行业信息
const regionIndustryInfo = {
  province: "广东省",
  city: "深圳市",
  industryCategory: "软件和信息技术服务业",
  industryDetail: "软件开发"
};

// 计算经营指标
function calculateBusinessMetrics(invoices) {
  let salesRevenue = 0;
  let salesTax = 0;
  let purchaseExpense = 0;
  let purchaseTax = 0;

  const suppliers = new Set();
  const customers = new Set();
  const relatedSuppliers = new Set();
  const relatedCustomers = new Set();

  let relatedSalesAmount = 0;
  let relatedPurchaseAmount = 0;

  invoices.forEach(invoice => {
    const isSale = invoice.buyer_name === "深圳创新科技有限公司";
    const amount = invoice.total_amount;
    const tax = invoice.tax_amount || 0;

    if (isSale) {
      salesRevenue += amount;
      salesTax += tax;
      customers.add(invoice.seller_name);

      // 判断是否关联交易（这里简化判断，企业名称相似度）
      if (invoice.seller_name.includes('深圳') || invoice.seller_name.includes('科技') ||
          invoice.seller_name.includes('创新') || invoice.seller_name.includes('有限公司')) {
        relatedSalesAmount += amount;
        relatedCustomers.add(invoice.seller_name);
      }
    } else {
      purchaseExpense += amount;
      purchaseTax += tax;
      suppliers.add(invoice.buyer_name);

      // 判断是否关联交易
      if (invoice.buyer_name.includes('深圳') || invoice.buyer_name.includes('科技') ||
          invoice.buyer_name.includes('创新') || invoice.buyer_name.includes('有限公司')) {
        relatedPurchaseAmount += amount;
        relatedSuppliers.add(invoice.buyer_name);
      }
    }
  });

  return {
    salesRevenue,
    salesTax,
    purchaseExpense,
    purchaseTax,
    supplierCount: suppliers.size,
    customerCount: customers.size,
    relatedSalesAmount,
    relatedPurchaseAmount,
    relatedSupplierCount: relatedSuppliers.size,
    relatedCustomerCount: relatedCustomers.size
  };
}

// 生成商品分析
function generateProductAnalysis(invoices) {
  const productMap = new Map();
  const purchaseProductMap = new Map();

  invoices.forEach(invoice => {
    const isSale = invoice.buyer_name === "深圳创新科技有限公司";
    const details = invoice.details || [];

    details.forEach(detail => {
      const key = detail.item_name;
      const amount = detail.amount || 0;

      if (isSale) {
        if (!productMap.has(key)) {
          productMap.set(key, { amount: 0, count: 0, customers: new Set() });
        }
        const data = productMap.get(key);
        data.amount += amount;
        data.count += 1;
        data.customers.add(invoice.seller_name);
      } else {
        if (!purchaseProductMap.has(key)) {
          purchaseProductMap.set(key, { amount: 0, count: 0, suppliers: new Set() });
        }
        const data = purchaseProductMap.get(key);
        data.amount += amount;
        data.count += 1;
        data.suppliers.add(invoice.buyer_name);
      }
    });
  });

  // 主营商品TOP5
  const topProducts = Array.from(productMap.entries())
    .sort((a, b) => b[1].amount - a[1].amount)
    .slice(0, 5)
    .map(([name, data]) => ({
      name,
      sales: data.amount,
      salesPercentage: ((data.amount / calculateBusinessMetrics(invoices).salesRevenue) * 100).toFixed(2) + '%',
      invoiceCount: data.count,
      mainCustomer: Array.from(data.customers)[0] || '',
      customerPurchaseAmount: data.amount
    }));

  // 采购商品TOP5
  const topPurchaseProducts = Array.from(purchaseProductMap.entries())
    .sort((a, b) => b[1].amount - a[1].amount)
    .slice(0, 5)
    .map(([name, data]) => ({
      name,
      purchase: data.amount,
      purchasePercentage: ((data.amount / calculateBusinessMetrics(invoices).purchaseExpense) * 100).toFixed(2) + '%',
      invoiceCount: data.count,
      mainSupplier: Array.from(data.suppliers)[0] || '',
      supplierSaleAmount: data.amount
    }));

  return {
    productAnalysis: {
      collectionPeriod: "2024-01-01至2024-12-31",
      totalInvoices: invoices.filter(inv => inv.buyer_name === "深圳创新科技有限公司").length,
      totalAmount: calculateBusinessMetrics(invoices).salesRevenue,
      amountPercentage: "100.00%",
      productCategories: productMap.size
    },
    purchaseProductAnalysis: {
      collectionPeriod: "2024-01-01至2024-12-31",
      totalInvoices: invoices.filter(inv => inv.buyer_name !== "深圳创新科技有限公司").length,
      totalAmount: calculateBusinessMetrics(invoices).purchaseExpense,
      amountPercentage: "100.00%",
      productCategories: purchaseProductMap.size
    },
    topProducts,
    topPurchaseProducts
  };
}

// 生成统计数据
function generateStatistics(invoices) {
  const monthlyStats = new Map();
  const taxRateStats = new Map();

  invoices.forEach(invoice => {
    const date = new Date(invoice.issue_date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const isSale = invoice.buyer_name === "深圳创新科技有限公司";

    // 按月统计
    if (!monthlyStats.has(monthKey)) {
      monthlyStats.set(monthKey, {
        normalAmount: 0, normalCount: 0,
        voidAmount: 0, voidCount: 0,
        redAmount: 0, redCount: 0,
        specialAmount: 0, specialCount: 0,
        ordinaryAmount: 0, ordinaryCount: 0
      });
    }

    const monthData = monthlyStats.get(monthKey);
    if (isSale) {
      monthData.normalAmount += invoice.total_amount;
      monthData.normalCount += 1;
    } else {
      monthData.ordinaryAmount += invoice.total_amount;
      monthData.ordinaryCount += 1;
    }

    // 税率统计
    if (!taxRateStats.has(monthKey)) {
      taxRateStats.set(monthKey, {
        rate0: '0.00%', rate3: '0.00%', rate5: '0.00%', rate6: '0.00%',
        rate9: '0.00%', rate10: '0.00%', rate11: '0.00%', rate13: '0.00%',
        rate16: '0.00%', rate17: '0.00%', otherRate: '0.00%'
      });
    }

    const taxData = taxRateStats.get(monthKey);
    const details = invoice.details || [];
    details.forEach(detail => {
      const taxRate = detail.tax_rate || 0;
      const key = `rate${Math.round(taxRate * 100)}`;
      if (taxData.hasOwnProperty(key)) {
        const current = parseFloat(taxData[key]);
        taxData[key] = (current + detail.amount).toFixed(2) + '%';
      } else {
        taxData.otherRate = (parseFloat(taxData.otherRate) + detail.amount).toFixed(2) + '%';
      }
    });
  });

  return {
    invoiceStats: Array.from(monthlyStats.entries()).map(([date, data]) => ({ date, ...data })),
    taxRateStats: Array.from(taxRateStats.entries()).map(([date, data]) => ({ date, ...data }))
  };
}

// 生成供应商和客户分析
function generatePartnerAnalysis(invoices) {
  const suppliers = new Map();
  const customers = new Map();

  invoices.forEach(invoice => {
    const isSale = invoice.buyer_name === "深圳创新科技有限公司";
    const partnerName = isSale ? invoice.seller_name : invoice.buyer_name;
    const amount = invoice.total_amount;

    const targetMap = isSale ? customers : suppliers;
    if (!targetMap.has(partnerName)) {
      targetMap.set(partnerName, { amount: 0, count: 0, lastDate: invoice.issue_date });
    }
    const data = targetMap.get(partnerName);
    data.amount += amount;
    data.count += 1;
    if (invoice.issue_date > data.lastDate) {
      data.lastDate = invoice.issue_date;
    }
  });

  const metrics = calculateBusinessMetrics(invoices);

  // 供应商分析
  const supplierList = Array.from(suppliers.entries())
    .sort((a, b) => b[1].amount - a[1].amount);

  const topSuppliers = supplierList.slice(0, 10).map(([name, data]) => ({
    name,
    totalAmount: data.amount,
    invoiceCount: data.count,
    amountPercentage: ((data.amount / metrics.purchaseExpense) * 100).toFixed(2) + '%',
    relationType: name.includes('深圳') || name.includes('科技') ? '关联方' : '非关联方',
    lastTransactionDate: data.lastDate
  }));

  const relatedSuppliers = topSuppliers.filter(s => s.relationType === '关联方');

  const supplierSummary = {
    collectionPeriod: "2024-01-01至2024-12-31",
    totalPartners: suppliers.size,
    totalAmount: metrics.purchaseExpense,
    averageAmount: metrics.purchaseExpense / suppliers.size,
    relatedPercentage: ((metrics.relatedPurchaseAmount / metrics.purchaseExpense) * 100).toFixed(2) + '%',
    amountPercentage: "100.00%",
    top3Concentration: (supplierList.slice(0, 3).reduce((sum, [, data]) => sum + data.amount, 0) / metrics.purchaseExpense * 100).toFixed(2),
    concentrationLevel: "较低"
  };

  // 客户分析
  const customerList = Array.from(customers.entries())
    .sort((a, b) => b[1].amount - a[1].amount);

  const topCustomers = customerList.slice(0, 10).map(([name, data]) => ({
    name,
    totalAmount: data.amount,
    invoiceCount: data.count,
    amountPercentage: ((data.amount / metrics.salesRevenue) * 100).toFixed(2) + '%',
    relationType: name.includes('深圳') || name.includes('科技') ? '关联方' : '非关联方',
    lastTransactionDate: data.lastDate
  }));

  const relatedCustomers = topCustomers.filter(c => c.relationType === '关联方');

  const customerSummary = {
    collectionPeriod: "2024-01-01至2024-12-31",
    totalPartners: customers.size,
    totalAmount: metrics.salesRevenue,
    averageAmount: metrics.salesRevenue / customers.size,
    relatedPercentage: ((metrics.relatedSalesAmount / metrics.salesRevenue) * 100).toFixed(2) + '%',
    amountPercentage: "100.00%",
    top3Concentration: (customerList.slice(0, 3).reduce((sum, [, data]) => sum + data.amount, 0) / metrics.salesRevenue * 100).toFixed(2),
    concentrationLevel: "适中"
  };

  return {
    supplierSummary,
    topSuppliers,
    relatedSuppliers,
    customerSummary,
    topCustomers,
    relatedCustomers
  };
}

// 企业详细信息
const enterpriseDetails = {
  shareholders: [
    {
      name: "张三",
      type: "自然人股东",
      contributionRatio: "60.00%",
      contributionAmount: "600万元"
    },
    {
      name: "李四",
      type: "自然人股东",
      contributionRatio: "40.00%",
      contributionAmount: "400万元"
    }
  ],
  investments: [],
  executives: [
    {
      name: "张三",
      position: "董事长兼总经理"
    },
    {
      name: "李四",
      position: "副总经理"
    },
    {
      name: "王五",
      position: "财务总监"
    }
  ],
  companyChanges: [
    {
      changeItem: "经营范围",
      beforeContent: "软件开发",
      afterContent: "软件开发、技术服务、数据处理服务",
      changeDate: "2023-06-01"
    }
  ],
  externalShareholders: [],
  externalExecutives: []
};

// 票面银行信息
const bankInfo = [
  {
    period: "2024-01-01至2024-12-31",
    bankName: "中国建设银行",
    accountNumber: "6234****1234",
    totalAmount: calculateBusinessMetrics(invoices).salesRevenue,
    totalCount: invoices.filter(inv => inv.buyer_name === "深圳创新科技有限公司").length,
    amountPercentage: "100.00%"
  }
];

// 服务类支出明细
const serviceExpenses = [
  {
    serviceType: "人力资源服务",
    supplier: "智联招聘",
    months: {
      "2024-01": 15000,
      "2024-02": 12000,
      "2024-03": 18000,
      "2024-04": 16000,
      "2024-05": 14000,
      "2024-06": 17000,
      "2024-07": 13000,
      "2024-08": 19000,
      "2024-09": 16000,
      "2024-10": 20000,
      "2024-11": 18000,
      "2024-12": 22000
    }
  },
  {
    serviceType: "物业服务",
    supplier: "万科物业",
    months: {
      "2024-01": 25000,
      "2024-02": 25000,
      "2024-03": 25000,
      "2024-04": 25000,
      "2024-05": 25000,
      "2024-06": 25000,
      "2024-07": 25000,
      "2024-08": 25000,
      "2024-09": 25000,
      "2024-10": 25000,
      "2024-11": 25000,
      "2024-12": 25000
    }
  }
];

// 计算各项指标
const businessMetrics = calculateBusinessMetrics(invoices);
const productAnalysisData = generateProductAnalysis(invoices);
const statistics = generateStatistics(invoices);
const partnerAnalysis = generatePartnerAnalysis(invoices);

// 构建完整的数据结构
const enrichedData = {
  // 报告基本信息
  title: "深圳创新科技有限公司2024年度发票分析报告",
  companyName: "深圳创新科技有限公司",
  reportDate: new Date().toISOString().split('T')[0],
  reportCode: "RPT-" + Date.now(),
  queryAgency: "发票分析系统",
  period: {
    startDate: "2024-01-01",
    endDate: "2024-12-31"
  },

  // 1. 经营稳定性分析
  companyBasicInfo,
  bankInfo,
  regionIndustryInfo,
  businessMetrics,
  productAnalysis: productAnalysisData.productAnalysis,
  topProducts: productAnalysisData.topProducts,
  purchaseProductAnalysis: productAnalysisData.purchaseProductAnalysis,
  topPurchaseProducts: productAnalysisData.topPurchaseProducts,
  serviceExpenses,
  salesInvoiceStats: statistics.invoiceStats,
  salesTaxRateStats: statistics.taxRateStats,
  purchaseInvoiceStats: statistics.invoiceStats,
  purchaseTaxRateStats: statistics.taxRateStats,

  // 供应商分析
  supplierSummary: partnerAnalysis.supplierSummary,
  topSuppliers: partnerAnalysis.topSuppliers,
  relatedSuppliers: partnerAnalysis.relatedSuppliers,

  // 客户分析
  customerSummary: partnerAnalysis.customerSummary,
  topCustomers: partnerAnalysis.topCustomers,
  relatedCustomers: partnerAnalysis.relatedCustomers,

  // 2. 企业信息
  shareholders: enterpriseDetails.shareholders,
  investments: enterpriseDetails.investments,
  executives: enterpriseDetails.executives,
  companyChanges: enterpriseDetails.companyChanges,
  externalShareholders: enterpriseDetails.externalShareholders,
  externalExecutives: enterpriseDetails.externalExecutives,

  // 兼容性字段
  summary: {
    totalInvoices: invoices.length,
    totalAmount: businessMetrics.salesRevenue + businessMetrics.purchaseExpense,
    totalBuyers: partnerAnalysis.customerSummary.totalPartners,
    totalSellers: partnerAnalysis.supplierSummary.totalPartners
  },
  topBuyers: partnerAnalysis.topCustomers.slice(0, 5).map(c => ({
    name: c.name,
    amount: c.totalAmount,
    count: c.invoiceCount
  })),
  topSellers: partnerAnalysis.topSuppliers.slice(0, 5).map(s => ({
    name: s.name,
    amount: s.totalAmount,
    count: s.invoiceCount
  })),
  monthlyTrend: statistics.invoiceStats.map(stat => ({
    month: stat.date,
    amount: stat.normalAmount,
    count: stat.normalCount
  })),

  // AI分析结果
  aiAnalysis: {
    industry: "软件和信息技术服务业",
    riskLevel: "低风险",
    recommendations: [
      "继续保持稳定的客户关系和供应商合作",
      "关注市场变化，适时调整产品策略",
      "加强现金流管理，确保资金链稳定",
      "考虑扩大市场份额，提升市场竞争力"
    ]
  },

  // 原始发票数据
  invoices: invoices
};

// 保存富化后的数据
fs.writeFileSync(enrichedDataPath, JSON.stringify(enrichedData, null, 2), 'utf8');
console.log(`✅ 数据富化完成，已保存到: ${enrichedDataPath}`);
console.log(`📊 统计信息:`);
console.log(`   - 总发票数: ${invoices.length}`);
console.log(`   - 销售收入: ${businessMetrics.salesRevenue.toLocaleString()} 元`);
console.log(`   - 采购支出: ${businessMetrics.purchaseExpense.toLocaleString()} 元`);
console.log(`   - 供应商数量: ${businessMetrics.supplierCount}`);
console.log(`   - 客户数量: ${businessMetrics.customerCount}`);
console.log(`   - 主营产品类别: ${productAnalysisData.productAnalysis.productCategories}`);
console.log(`   - 采购产品类别: ${productAnalysisData.purchaseProductAnalysis.productCategories}`);
