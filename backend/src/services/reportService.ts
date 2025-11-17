import * as puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

// 企业基本信息
interface CompanyBasicInfo {
  creditCode: string;
  taxCreditLevel: string;
  companyType: string;
  legalPerson: string;
  businessStatus: string;
  registeredCapital: string;
  registeredAddress: string;
  establishmentDate: string;
  approvalDate: string;
  businessTermStart: string;
  businessTermEnd: string;
  businessScope: string;
}

// 票面银行信息
interface BankInfo {
  period: string;
  bankName: string;
  accountNumber: string;
  totalAmount: number;
  totalCount: number;
  amountPercentage: string;
}

// 区域和行业信息
interface RegionIndustryInfo {
  province: string;
  city: string;
  industryCategory: string;
  industryDetail: string;
}

// 主要经营指标
interface BusinessMetrics {
  salesRevenue: number;
  salesTax: number;
  purchaseExpense: number;
  purchaseTax: number;
  supplierCount: number;
  customerCount: number;
  relatedSalesAmount: number;
  relatedPurchaseAmount: number;
  relatedSupplierCount: number;
  relatedCustomerCount: number;
}

// 商品分析
interface ProductAnalysis {
  collectionPeriod: string;
  totalInvoices: number;
  totalAmount: number;
  amountPercentage: string;
  productCategories: number;
}

// 主营商品
interface TopProduct {
  name: string;
  sales: number;
  salesPercentage: string;
  invoiceCount: number;
  mainCustomer: string;
  customerPurchaseAmount: number;
}

// 采购商品
interface TopPurchaseProduct {
  name: string;
  purchase: number;
  purchasePercentage: string;
  invoiceCount: number;
  mainSupplier: string;
  supplierSaleAmount: number;
}

// 发票数据统计
interface InvoiceStats {
  date: string;
  normalAmount: number;
  normalCount: number;
  voidAmount: number;
  voidCount: number;
  redAmount: number;
  redCount: number;
  specialAmount: number;
  specialCount: number;
  ordinaryAmount: number;
  ordinaryCount: number;
}

// 税率统计
interface TaxRateStats {
  date: string;
  rate0: string;
  rate3: string;
  rate5: string;
  rate6: string;
  rate9: string;
  rate10: string;
  rate11: string;
  rate13: string;
  rate16: string;
  rate17: string;
  otherRate: string;
}

// 服务类支出明细
interface ServiceExpense {
  serviceType: string;
  supplier: string;
  months: {
    [key: string]: number;
  };
}

// 供应商/客户汇总分析
interface PartnerSummary {
  collectionPeriod: string;
  totalPartners: number;
  totalAmount: number;
  averageAmount: number;
  relatedPercentage: string;
  amountPercentage: string;
  top3Concentration: number;
  concentrationLevel: string;
}

// 供应商/客户详情
interface PartnerDetail {
  name: string;
  totalAmount: number;
  invoiceCount: number;
  amountPercentage: string;
  relationType: string;
  lastTransactionDate: string;
}

// 股东信息
interface ShareholderInfo {
  name: string;
  type: string;
  contributionRatio: string;
  contributionAmount: string;
}

// 对外投资信息
interface InvestmentInfo {
  companyName: string;
  creditCode: string;
  registeredCapital: string;
  investmentRatio: string;
  status: string;
  type: string;
  contributionAmount: string;
}

// 高管信息
interface ExecutiveInfo {
  name: string;
  position: string;
}

// 企业变更信息
interface CompanyChange {
  changeItem: string;
  beforeContent: string;
  afterContent: string;
  changeDate: string;
}

// 对外股东信息
interface ExternalShareholder {
  companyName: string;
  creditCode: string;
  registeredCapital: string;
  investmentRatio: string;
  status: string;
  type: string;
  contributionAmount: string;
}

// 对外高管信息
interface ExternalExecutive {
  companyName: string;
  registeredCapital: string;
  status: string;
  type: string;
  position: string;
}

interface ReportData {
  // 报告基本信息
  title: string;
  companyName?: string;
  reportDate: string;
  reportCode: string;
  queryAgency: string;
  period: {
    startDate: string;
    endDate: string;
  };

  // 1. 经营稳定性分析
  companyBasicInfo: CompanyBasicInfo;
  bankInfo: BankInfo[];
  regionIndustryInfo: RegionIndustryInfo;
  businessMetrics: BusinessMetrics;
  productAnalysis: ProductAnalysis;
  topProducts: TopProduct[];
  purchaseProductAnalysis: ProductAnalysis;
  topPurchaseProducts: TopPurchaseProduct[];
  serviceExpenses: ServiceExpense[];
  salesInvoiceStats: InvoiceStats[];
  salesTaxRateStats: TaxRateStats[];
  purchaseInvoiceStats: InvoiceStats[];
  purchaseTaxRateStats: TaxRateStats[];

  // 供应商分析
  supplierSummary: PartnerSummary;
  topSuppliers: PartnerDetail[];
  relatedSuppliers: PartnerDetail[];

  // 客户分析
  customerSummary: PartnerSummary;
  topCustomers: PartnerDetail[];
  relatedCustomers: PartnerDetail[];

  // 2. 企业信息
  shareholders: ShareholderInfo[];
  investments: InvestmentInfo[];
  executives: ExecutiveInfo[];
  companyChanges: CompanyChange[];
  externalShareholders: ExternalShareholder[];
  externalExecutives: ExternalExecutive[];

  // 兼容性字段（原有字段）
  summary: {
    totalInvoices: number;
    totalAmount: number;
    totalBuyers: number;
    totalSellers: number;
  };
  topBuyers: Array<{
    name: string;
    amount: number;
    count: number;
  }>;
  topSellers: Array<{
    name: string;
    amount: number;
    count: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    amount: number;
    count: number;
  }>;
  aiAnalysis?: {
    industry: string;
    riskLevel: string;
    recommendations: string[];
  };
}

class ReportService {
  private browser: puppeteer.Browser | null = null;

  // 初始化浏览器实例
  async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
    }
    return this.browser;
  }

  // 关闭浏览器实例
  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  // 生成HTML报告模板
  private generateHtmlReport(data: ReportData): string {
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY'
      }).format(amount);
    };

    const formatNumber = (num: number) => {
      return new Intl.NumberFormat('zh-CN').format(num);
    };

    return `
      <!DOCTYPE html>
      <html lang="zh-CN">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${data.title}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          body {
            font-family: 'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
            line-height: 1.6;
            color: #333;
            background: #fff;
          }

          .container {
            max-width: 1000px;
            margin: 0 auto;
            padding: 40px;
          }

          .header {
            text-align: center;
            border-bottom: 3px solid #1890ff;
            padding-bottom: 20px;
            margin-bottom: 40px;
          }

          .header h1 {
            font-size: 28px;
            color: #1890ff;
            margin-bottom: 10px;
          }

          .header .subtitle {
            font-size: 16px;
            color: #666;
          }

          .report-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
            padding: 20px;
            background: #f5f5f5;
            border-radius: 8px;
          }

          .info-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .info-label {
            font-weight: bold;
            color: #666;
          }

          .info-value {
            color: #333;
          }

          .section {
            margin-bottom: 50px;
            page-break-inside: avoid;
          }

          .section-title {
            font-size: 22px;
            color: #1890ff;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #1890ff;
          }

          .subsection-title {
            font-size: 18px;
            color: #333;
            margin-bottom: 15px;
            padding-bottom: 8px;
            border-bottom: 1px solid #eee;
          }

          .table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            font-size: 12px;
          }

          .table th,
          .table td {
            padding: 8px 12px;
            text-align: left;
            border-bottom: 1px solid #eee;
          }

          .table th {
            background: #f5f5f5;
            font-weight: bold;
            color: #333;
            white-space: nowrap;
          }

          .table tr:hover {
            background: #f9f9f9;
          }

          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
          }

          .stat-card {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            border-left: 4px solid #1890ff;
          }

          .stat-card .value {
            font-size: 24px;
            font-weight: bold;
            color: #1890ff;
            display: block;
            margin-bottom: 5px;
          }

          .stat-card .label {
            font-size: 14px;
            color: #666;
          }

          .company-info {
            background: #f9f9ff;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
          }

          .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 15px;
          }

          .info-row {
            display: flex;
            margin-bottom: 8px;
          }

          .info-key {
            font-weight: bold;
            min-width: 120px;
            color: #666;
          }

          .info-value {
            flex: 1;
            color: #333;
          }

          .ai-analysis {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 25px;
            border-radius: 12px;
            margin-top: 30px;
          }

          .ai-analysis h3 {
            color: white;
            margin-bottom: 15px;
          }

          .recommendations {
            list-style: none;
            padding: 0;
          }

          .recommendations li {
            padding: 8px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }

          .recommendations li:before {
            content: "✓";
            color: #52c41a;
            font-weight: bold;
            margin-right: 10px;
          }

          .footer {
            text-align: center;
            margin-top: 50px;
            padding-top: 30px;
            border-top: 1px solid #eee;
            color: #999;
            font-size: 12px;
          }

          .page-break {
            page-break-before: always;
          }

          @media print {
            .container {
              padding: 20px;
            }
            .section {
              page-break-inside: avoid;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- 报告头部 -->
          <div class="header">
            <h1>${data.title}</h1>
            <div class="subtitle">票务通信用审核报告</div>
          </div>

          <!-- 报告基本信息 -->
          <div class="report-info">
            <div class="info-item">
              <span class="info-label">企业名称：</span>
              <span class="info-value">${data.companyName || '***有限公司'}</span>
            </div>
            <div class="info-item">
              <span class="info-label">查询机构：</span>
              <span class="info-value">${data.queryAgency}</span>
            </div>
            <div class="info-item">
              <span class="info-label">报告时间：</span>
              <span class="info-value">${data.reportDate}</span>
            </div>
            <div class="info-item">
              <span class="info-label">报告编码：</span>
              <span class="info-value">${data.reportCode}</span>
            </div>
          </div>

          <!-- 1. 经营稳定性分析 -->
          <div class="section">
            <h2 class="section-title">1. 经营稳定性分析</h2>

            <!-- 1.1 企业基本信息 -->
            <div class="section">
              <h3 class="subsection-title">1.1 企业基本信息</h3>
              <div class="company-info">
                <div class="info-grid">
                  <div class="info-row">
                    <span class="info-key">统一社会信用代码：</span>
                    <span class="info-value">${data.companyBasicInfo.creditCode}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">纳税信用等级：</span>
                    <span class="info-value">${data.companyBasicInfo.taxCreditLevel}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">企业类型：</span>
                    <span class="info-value">${data.companyBasicInfo.companyType}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">法定代表人：</span>
                    <span class="info-value">${data.companyBasicInfo.legalPerson}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">经营状态：</span>
                    <span class="info-value">${data.companyBasicInfo.businessStatus}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">注册资本：</span>
                    <span class="info-value">${data.companyBasicInfo.registeredCapital}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">注册地址：</span>
                    <span class="info-value">${data.companyBasicInfo.registeredAddress}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">成立日期：</span>
                    <span class="info-value">${data.companyBasicInfo.establishmentDate}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">核准日期：</span>
                    <span class="info-value">${data.companyBasicInfo.approvalDate}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">经营期限起：</span>
                    <span class="info-value">${data.companyBasicInfo.businessTermStart}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">经营期限至：</span>
                    <span class="info-value">${data.companyBasicInfo.businessTermEnd}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-key">经营范围：</span>
                    <span class="info-value" style="line-height: 1.4;">${data.companyBasicInfo.businessScope}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 1.2 票面银行信息 -->
            <div class="section">
              <h3 class="subsection-title">1.2 票面银行信息</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>开票时间</th>
                    <th>开户行</th>
                    <th>银行账号</th>
                    <th>开票总金额（元）</th>
                    <th>总份数</th>
                    <th>金额占比</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.bankInfo.map(bank => `
                    <tr>
                      <td>${bank.period}</td>
                      <td>${bank.bankName}</td>
                      <td>${bank.accountNumber}</td>
                      <td>${formatCurrency(bank.totalAmount)}</td>
                      <td>${bank.totalCount}</td>
                      <td>${bank.amountPercentage}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 1.3 所属区域及行业 -->
            <div class="section">
              <h3 class="subsection-title">1.3 所属区域及行业</h3>
              <div class="info-grid">
                <div class="info-row">
                  <span class="info-key">所属省份：</span>
                  <span class="info-value">${data.regionIndustryInfo.province}</span>
                </div>
                <div class="info-row">
                  <span class="info-key">所属市区：</span>
                  <span class="info-value">${data.regionIndustryInfo.city || '--'}</span>
                </div>
                <div class="info-row">
                  <span class="info-key">行业门类：</span>
                  <span class="info-value">${data.regionIndustryInfo.industryCategory || '制造业'}</span>
                </div>
                <div class="info-row">
                  <span class="info-key">行业明细：</span>
                  <span class="info-value">${data.regionIndustryInfo.industryDetail || '金属制品制造业'}</span>
                </div>
              </div>
            </div>

            <!-- 1.4 主要经营指标 -->
            <div class="section">
              <h3 class="subsection-title">1.4 主要经营指标</h3>
            <div class="stats-grid">
              <div class="stat-card">
                  <div class="value">${formatCurrency(data.businessMetrics.salesRevenue)}</div>
                  <div class="label">销售收入-开票金额（元）</div>
              </div>
              <div class="stat-card">
                  <div class="value">${formatCurrency(data.businessMetrics.salesTax)}</div>
                  <div class="label">销售收入-税额（元）</div>
              </div>
              <div class="stat-card">
                  <div class="value">${formatCurrency(data.businessMetrics.purchaseExpense)}</div>
                  <div class="label">采购支出-开票金额（元）</div>
              </div>
              <div class="stat-card">
                  <div class="value">${formatCurrency(data.businessMetrics.purchaseTax)}</div>
                  <div class="label">采购支出-税额（元）</div>
              </div>
                <div class="stat-card">
                  <div class="value">${data.businessMetrics.supplierCount}</div>
                  <div class="label">供应商数量（个）</div>
                </div>
                <div class="stat-card">
                  <div class="value">${data.businessMetrics.customerCount}</div>
                  <div class="label">客户数量（个）</div>
                </div>
            </div>
          </div>

            <!-- 1.5 主营商品分析 -->
          <div class="section">
              <h3 class="subsection-title">1.5 主营商品分析</h3>
              <p style="margin-bottom: 15px;">采集时间区间：${data.productAnalysis.collectionPeriod}</p>
              <p style="margin-bottom: 15px;">
                发票份数（含商品明细）：${data.productAnalysis.totalInvoices}份，总金额：${formatCurrency(data.productAnalysis.totalAmount)}，占全部金额比例${data.productAnalysis.amountPercentage}。
              </p>
              <p style="margin-bottom: 15px;">
                该公司累计销售商品类别数量为：${data.productAnalysis.productCategories}。
              </p>
            </div>

            <!-- 1.6 前十大主营商品 -->
            <div class="section">
              <h3 class="subsection-title">1.6 前十大主营商品</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>商品名称</th>
                    <th>销售额（元）</th>
                    <th>占销售总额百分比</th>
                    <th>份数</th>
                    <th>主要客户</th>
                    <th>主要客户采购此商品金额（元）</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.topProducts.map(product => `
                    <tr>
                      <td>${product.name}</td>
                      <td>${formatCurrency(product.sales)}</td>
                      <td>${product.salesPercentage}</td>
                      <td>${product.invoiceCount}</td>
                      <td>${product.mainCustomer}</td>
                      <td>${formatCurrency(product.customerPurchaseAmount)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 1.7 销项发票数据统计 -->
            <div class="section">
              <h3 class="subsection-title">1.7 销项发票数据统计</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>日期</th>
                    <th>正常发票金额（元）</th>
                    <th>正常发票份数</th>
                    <th>作废发票金额（元）</th>
                    <th>作废发票份数</th>
                    <th>冲红发票金额（元）</th>
                    <th>冲红发票份数</th>
                    <th>专用发票金额（元）</th>
                    <th>专用发票份数</th>
                    <th>普通发票金额（元）</th>
                    <th>普通发票份数</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.salesInvoiceStats.map(stat => `
                    <tr>
                      <td>${stat.date}</td>
                      <td>${formatCurrency(stat.normalAmount)}</td>
                      <td>${stat.normalCount}</td>
                      <td>${formatCurrency(stat.voidAmount)}</td>
                      <td>${stat.voidCount}</td>
                      <td>${formatCurrency(stat.redAmount)}</td>
                      <td>${stat.redCount}</td>
                      <td>${formatCurrency(stat.specialAmount)}</td>
                      <td>${stat.specialCount}</td>
                      <td>${formatCurrency(stat.ordinaryAmount)}</td>
                      <td>${stat.ordinaryCount}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 1.8 销项发票税率统计 -->
            <div class="section">
              <h3 class="subsection-title">1.8 销项发票税率统计</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>日期</th>
                    <th>0%税率</th>
                    <th>3%税率</th>
                    <th>5%税率</th>
                    <th>6%税率</th>
                    <th>9%税率</th>
                    <th>10%税率</th>
                    <th>11%税率</th>
                    <th>13%税率</th>
                    <th>16%税率</th>
                    <th>17%税率</th>
                    <th>其他税率</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.salesTaxRateStats.map(stat => `
                    <tr>
                      <td>${stat.date}</td>
                      <td>${stat.rate0}</td>
                      <td>${stat.rate3}</td>
                      <td>${stat.rate5}</td>
                      <td>${stat.rate6}</td>
                      <td>${stat.rate9}</td>
                      <td>${stat.rate10}</td>
                      <td>${stat.rate11}</td>
                      <td>${stat.rate13}</td>
                      <td>${stat.rate16}</td>
                      <td>${stat.rate17}</td>
                      <td>${stat.otherRate}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 1.9 采购商品分析 -->
            <div class="section">
              <h3 class="subsection-title">1.9 采购商品分析</h3>
              <p style="margin-bottom: 15px;">采集时间区间：${data.purchaseProductAnalysis.collectionPeriod}</p>
              <p style="margin-bottom: 15px;">
                发票份数（含商品明细）：${data.purchaseProductAnalysis.totalInvoices}份，总金额：${formatCurrency(data.purchaseProductAnalysis.totalAmount)}，占全部金额比例${data.purchaseProductAnalysis.amountPercentage}。
              </p>
              <p style="margin-bottom: 15px;">
                该公司累计采购商品类别数量为：${data.purchaseProductAnalysis.productCategories}。
              </p>
            </div>

            <!-- 1.10 前十大采购商品 -->
            <div class="section">
              <h3 class="subsection-title">1.10 前十大采购商品</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>商品名称</th>
                    <th>采购额（元）</th>
                    <th>占采购总额百分比</th>
                    <th>份数</th>
                    <th>主要供应商</th>
                    <th>主要供应商销售此商品金额（元）</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.topPurchaseProducts.map(product => `
                    <tr>
                      <td>${product.name}</td>
                      <td>${formatCurrency(product.purchase)}</td>
                      <td>${product.purchasePercentage}</td>
                      <td>${product.invoiceCount}</td>
                      <td>${product.mainSupplier}</td>
                      <td>${formatCurrency(product.supplierSaleAmount)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 1.11 服务类支出明细 -->
            <div class="section">
              <h3 class="subsection-title">1.11 服务类支出明细</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>服务类型</th>
                    <th>供应商</th>
                    ${Object.keys(data.serviceExpenses[0]?.months || {}).map(month => `<th>${month}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${data.serviceExpenses.map(service => `
                    <tr>
                      <td>${service.serviceType}</td>
                      <td>${service.supplier}</td>
                      ${Object.values(service.months).map(amount => `<td>${formatCurrency(amount)}</td>`).join('')}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 1.12 进项发票数据统计 -->
            <div class="section">
              <h3 class="subsection-title">1.12 进项发票数据统计</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>日期</th>
                    <th>正常发票金额（元）</th>
                    <th>正常发票份数</th>
                    <th>作废发票金额（元）</th>
                    <th>作废发票份数</th>
                    <th>冲红发票金额（元）</th>
                    <th>冲红发票份数</th>
                    <th>专用发票金额（元）</th>
                    <th>专用发票份数</th>
                    <th>普通发票金额（元）</th>
                    <th>普通发票份数</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.purchaseInvoiceStats.map(stat => `
                    <tr>
                      <td>${stat.date}</td>
                      <td>${formatCurrency(stat.normalAmount)}</td>
                      <td>${stat.normalCount}</td>
                      <td>${formatCurrency(stat.voidAmount)}</td>
                      <td>${stat.voidCount}</td>
                      <td>${formatCurrency(stat.redAmount)}</td>
                      <td>${stat.redCount}</td>
                      <td>${formatCurrency(stat.specialAmount)}</td>
                      <td>${stat.specialCount}</td>
                      <td>${formatCurrency(stat.ordinaryAmount)}</td>
                      <td>${stat.ordinaryCount}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 1.13 进项发票税率统计 -->
            <div class="section">
              <h3 class="subsection-title">1.13 进项发票税率统计</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>日期</th>
                    <th>0%税率</th>
                    <th>3%税率</th>
                    <th>5%税率</th>
                    <th>6%税率</th>
                    <th>9%税率</th>
                    <th>10%税率</th>
                    <th>11%税率</th>
                    <th>13%税率</th>
                    <th>16%税率</th>
                    <th>17%税率</th>
                    <th>其他</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.purchaseTaxRateStats.map(stat => `
                    <tr>
                      <td>${stat.date}</td>
                      <td>${stat.rate0}</td>
                      <td>${stat.rate3}</td>
                      <td>${stat.rate5}</td>
                      <td>${stat.rate6}</td>
                      <td>${stat.rate9}</td>
                      <td>${stat.rate10}</td>
                      <td>${stat.rate11}</td>
                      <td>${stat.rate13}</td>
                      <td>${stat.rate16}</td>
                      <td>${stat.rate17}</td>
                      <td>${stat.otherRate}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 1.14 供应商汇总分析 -->
            <div class="section">
              <h3 class="subsection-title">1.14 供应商汇总分析</h3>
              <p style="margin-bottom: 15px;">采集时间区间：${data.supplierSummary.collectionPeriod}</p>
              <p style="margin-bottom: 15px;">
                该公司近一年累计供应商${data.supplierSummary.totalPartners}家，总交易金额为${formatCurrency(data.supplierSummary.totalAmount)}，平均交易金额为${formatCurrency(data.supplierSummary.averageAmount)}；
                关联企业数量占比${data.supplierSummary.relatedPercentage}，交易金额占比${data.supplierSummary.amountPercentage}；
              </p>
              <p style="margin-bottom: 15px;">
                前三大供应商集中度：${data.supplierSummary.top3Concentration}，集中度为${data.supplierSummary.concentrationLevel}。
              </p>
            </div>

            <!-- 1.15 前十大供应商 -->
            <div class="section">
              <h3 class="subsection-title">1.15 前十大供应商</h3>
                <table class="table">
                  <thead>
                    <tr>
                      <th>企业名称</th>
                    <th>交易总金额（元）</th>
                    <th>开票份数</th>
                    <th>交易金额占比</th>
                    <th>关联关系</th>
                    <th>最后交易日期</th>
                    </tr>
                  </thead>
                  <tbody>
                  ${data.topSuppliers.map(supplier => `
                    <tr>
                      <td>${supplier.name}</td>
                      <td>${formatCurrency(supplier.totalAmount)}</td>
                      <td>${supplier.invoiceCount}</td>
                      <td>${supplier.amountPercentage}</td>
                      <td>${supplier.relationType}</td>
                      <td>${supplier.lastTransactionDate}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

            <!-- 1.16 关联供应商 -->
            <div class="section">
              <h3 class="subsection-title">1.16 关联供应商</h3>
                <table class="table">
                  <thead>
                    <tr>
                      <th>企业名称</th>
                    <th>交易总金额（元）</th>
                    <th>开票份数</th>
                    <th>交易金额占比</th>
                    <th>关联关系</th>
                    <th>最后交易日期</th>
                    </tr>
                  </thead>
                  <tbody>
                  ${data.relatedSuppliers.map(supplier => `
                    <tr>
                      <td>${supplier.name}</td>
                      <td>${formatCurrency(supplier.totalAmount)}</td>
                      <td>${supplier.invoiceCount}</td>
                      <td>${supplier.amountPercentage}</td>
                      <td>${supplier.relationType}</td>
                      <td>${supplier.lastTransactionDate}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

            <!-- 1.17 客户汇总分析 -->
            <div class="section">
              <h3 class="subsection-title">1.17 客户汇总分析</h3>
              <p style="margin-bottom: 15px;">采集时间区间：${data.customerSummary.collectionPeriod}</p>
              <p style="margin-bottom: 15px;">
                该公司近一年累计客户${data.customerSummary.totalPartners}家，总交易金额为${formatCurrency(data.customerSummary.totalAmount)}，平均交易金额为${formatCurrency(data.customerSummary.averageAmount)}；
                关联企业占比${data.customerSummary.relatedPercentage}，交易金额占比${data.customerSummary.amountPercentage}；
              </p>
              <p style="margin-bottom: 15px;">
                前三大客户集中度：${data.customerSummary.top3Concentration}，集中度为${data.customerSummary.concentrationLevel}。
              </p>
            </div>

            <!-- 1.18 前十大客户 -->
            <div class="section">
              <h3 class="subsection-title">1.18 前十大客户</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>企业名称</th>
                    <th>交易总金额（元）</th>
                    <th>开票份数</th>
                    <th>交易金额占比</th>
                    <th>关联关系</th>
                    <th>最后交易日期</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.topCustomers.map(customer => `
                    <tr>
                      <td>${customer.name}</td>
                      <td>${formatCurrency(customer.totalAmount)}</td>
                      <td>${customer.invoiceCount}</td>
                      <td>${customer.amountPercentage}</td>
                      <td>${customer.relationType}</td>
                      <td>${customer.lastTransactionDate}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
          </div>

            <!-- 1.19 关联客户 -->
          <div class="section">
              <h3 class="subsection-title">1.19 关联客户</h3>
            <table class="table">
              <thead>
                <tr>
                    <th>企业名称</th>
                    <th>交易总金额（元）</th>
                    <th>开票份数</th>
                    <th>交易金额占比</th>
                    <th>关联关系</th>
                    <th>最后交易日期</th>
                </tr>
              </thead>
              <tbody>
                  ${data.relatedCustomers.map(customer => `
                    <tr>
                      <td>${customer.name}</td>
                      <td>${formatCurrency(customer.totalAmount)}</td>
                      <td>${customer.invoiceCount}</td>
                      <td>${customer.amountPercentage}</td>
                      <td>${customer.relationType}</td>
                      <td>${customer.lastTransactionDate}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            </div>
          </div>

          <!-- 分页 -->
          <div class="page-break"></div>

          <!-- 2. 企业信息 -->
          <div class="section">
            <h2 class="section-title">2. 企业信息</h2>

            <!-- 2.1 企业股东信息 -->
            <div class="section">
              <h3 class="subsection-title">2.1 企业股东信息</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>股东名称</th>
                    <th>股东类型</th>
                    <th>出资比例</th>
                    <th>认缴出资额（万）/币种</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.shareholders.map(shareholder => `
                    <tr>
                      <td>${shareholder.name}</td>
                      <td>${shareholder.type}</td>
                      <td>${shareholder.contributionRatio}</td>
                      <td>${shareholder.contributionAmount}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 2.2 企业对外投资信息 -->
            <div class="section">
              <h3 class="subsection-title">2.2 企业对外投资信息</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>投资企业名称</th>
                    <th>统一社会信用代码</th>
                    <th>注册资本/币种</th>
                    <th>投资比例</th>
                    <th>企业状态</th>
                    <th>企业类型</th>
                    <th>认缴出资额（万）/币种</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.investments.map(investment => `
                    <tr>
                      <td>${investment.companyName}</td>
                      <td>${investment.creditCode}</td>
                      <td>${investment.registeredCapital}</td>
                      <td>${investment.investmentRatio}</td>
                      <td>${investment.status}</td>
                      <td>${investment.type}</td>
                      <td>${investment.contributionAmount}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 2.3 企业高管信息 -->
            <div class="section">
              <h3 class="subsection-title">2.3 企业高管信息</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>高管名称</th>
                    <th>职位</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.executives.map(executive => `
                    <tr>
                      <td>${executive.name}</td>
                      <td>${executive.position}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 2.4 企业历史变更 -->
            <div class="section">
              <h3 class="subsection-title">2.4 企业历史变更</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>变更事项</th>
                    <th>变更前内容</th>
                    <th>变更后内容</th>
                    <th>变更日期</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.companyChanges.map(change => `
                    <tr>
                      <td>${change.changeItem}</td>
                      <td style="max-width: 200px; word-wrap: break-word;">${change.beforeContent}</td>
                      <td style="max-width: 200px; word-wrap: break-word;">${change.afterContent}</td>
                      <td>${change.changeDate}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 2.5 企业主对外作为股东信息 -->
            <div class="section">
              <h3 class="subsection-title">2.5 企业主对外作为股东信息</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>企业名称</th>
                    <th>统一社会信用代码</th>
                    <th>注册资本（万）/币种</th>
                    <th>投资比例</th>
                    <th>企业状态</th>
                    <th>企业类型</th>
                    <th>认缴出资额（万）/币种</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.externalShareholders.map(shareholder => `
                    <tr>
                      <td>${shareholder.companyName}</td>
                      <td>${shareholder.creditCode}</td>
                      <td>${shareholder.registeredCapital}</td>
                      <td>${shareholder.investmentRatio}</td>
                      <td>${shareholder.status}</td>
                      <td>${shareholder.type}</td>
                      <td>${shareholder.contributionAmount}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- 2.6 企业主对外作为高管信息 -->
            <div class="section">
              <h3 class="subsection-title">2.6 企业主对外作为高管信息</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>企业名称</th>
                    <th>注册资本（万）/币种</th>
                    <th>企业状态</th>
                    <th>企业类型</th>
                    <th>职位</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.externalExecutives.map(executive => `
                    <tr>
                      <td>${executive.companyName}</td>
                      <td>${executive.registeredCapital}</td>
                      <td>${executive.status}</td>
                      <td>${executive.type}</td>
                      <td>${executive.position}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- AI分析 -->
          ${data.aiAnalysis ? `
          <div class="ai-analysis">
            <h3>🤖 AI 智能分析</h3>
            <div style="background: rgba(255, 255, 255, 0.1); padding: 10px; border-radius: 6px; margin-bottom: 15px;">
              <strong>行业分类：</strong>${data.aiAnalysis.industry}
            </div>
            <div style="background: #52c41a; display: inline-block; padding: 5px 15px; border-radius: 20px; font-size: 12px; font-weight: bold; margin-bottom: 15px;">
              风险等级：${data.aiAnalysis.riskLevel}
            </div>
            <h4 style="margin-bottom: 10px;">📋 分析建议：</h4>
            <ul class="recommendations">
              ${data.aiAnalysis.recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
          </div>
          ` : ''}

          <!-- 页脚 -->
          <div class="footer">
            <p>本报告由发票分析系统自动生成，仅供参考</p>
            <p>生成时间：${new Date().toLocaleString('zh-CN')}</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // 生成PDF报告
  async generatePdfReport(data: ReportData): Promise<Buffer> {
    try {
      const browser = await this.initBrowser();
      const page = await browser.newPage();

      // 生成HTML内容
      const htmlContent = this.generateHtmlReport(data);

      // 设置页面内容
      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0'
      });

      // 生成PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px'
        }
      });

      await page.close();

      return Buffer.from(pdfBuffer);
    } catch (error) {
      console.error('生成PDF报告失败:', error);
      throw new Error('PDF报告生成失败');
    }
  }

  // 获取报告数据
  async getReportData(params: {
    startDate?: string;
    endDate?: string;
    companyName?: string;
    includeAiAnalysis?: boolean;
  }): Promise<ReportData> {
    console.log('开始获取报告数据，参数:', params);

    const { startDate, endDate, companyName, includeAiAnalysis } = params;

    // 从富化数据文件中读取数据
    const enrichedDataPath = path.join(__dirname, '../../../科技公司发票数据_完整.json');
    let enrichedData;

    try {
      const enrichedDataContent = fs.readFileSync(enrichedDataPath, 'utf8');
      enrichedData = JSON.parse(enrichedDataContent);
      console.log('成功读取富化数据文件');
    } catch (error) {
      console.error('读取富化数据文件失败:', error);
      // 如果读取失败，返回基本的数据库查询数据
      return this.getReportDataFromDatabase(params);
    }

    // 使用富化数据构建报告
    const reportData: ReportData = {
      title: enrichedData.title,
      companyName: enrichedData.companyName,
      reportDate: enrichedData.reportDate,
      reportCode: enrichedData.reportCode,
      queryAgency: enrichedData.queryAgency,
      period: {
        startDate: params.startDate || enrichedData.period.startDate,
        endDate: params.endDate || enrichedData.period.endDate
      },
      companyBasicInfo: enrichedData.companyBasicInfo,
      bankInfo: enrichedData.bankInfo,
      regionIndustryInfo: enrichedData.regionIndustryInfo,
      businessMetrics: enrichedData.businessMetrics,
      productAnalysis: enrichedData.productAnalysis,
      topProducts: enrichedData.topProducts,
      purchaseProductAnalysis: enrichedData.purchaseProductAnalysis,
      topPurchaseProducts: enrichedData.topPurchaseProducts,
      serviceExpenses: enrichedData.serviceExpenses,
      salesInvoiceStats: enrichedData.salesInvoiceStats,
      salesTaxRateStats: enrichedData.salesTaxRateStats,
      purchaseInvoiceStats: enrichedData.purchaseInvoiceStats,
      purchaseTaxRateStats: enrichedData.purchaseTaxRateStats,
      supplierSummary: enrichedData.supplierSummary,
      topSuppliers: enrichedData.topSuppliers,
      relatedSuppliers: enrichedData.relatedSuppliers,
      customerSummary: enrichedData.customerSummary,
      topCustomers: enrichedData.topCustomers,
      relatedCustomers: enrichedData.relatedCustomers,
      shareholders: enrichedData.shareholders,
      investments: enrichedData.investments,
      executives: enrichedData.executives,
      companyChanges: enrichedData.companyChanges,
      externalShareholders: enrichedData.externalShareholders,
      externalExecutives: enrichedData.externalExecutives,

      // 兼容性字段
      summary: enrichedData.summary,
      topBuyers: enrichedData.topBuyers,
      topSellers: enrichedData.topSellers,
      monthlyTrend: enrichedData.monthlyTrend,

      // AI分析结果
      aiAnalysis: params.includeAiAnalysis ? enrichedData.aiAnalysis : undefined
    };

    console.log('报告数据构建完成');
    return reportData;
  }
}

export default new ReportService();
