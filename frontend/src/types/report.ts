export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  features: string[];
}

// 企业基本信息
export interface CompanyBasicInfo {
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
export interface BankInfo {
  period: string;
  bankName: string;
  accountNumber: string;
  totalAmount: number;
  totalCount: number;
  amountPercentage: string;
}

// 区域和行业信息
export interface RegionIndustryInfo {
  province: string;
  city: string;
  industryCategory: string;
  industryDetail: string;
}

// 主要经营指标
export interface BusinessMetrics {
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
export interface ProductAnalysis {
  collectionPeriod: string;
  totalInvoices: number;
  totalAmount: number;
  amountPercentage: string;
  productCategories: number;
}

// 主营商品
export interface TopProduct {
  name: string;
  sales: number;
  salesPercentage: string;
  invoiceCount: number;
  mainCustomer: string;
  customerPurchaseAmount: number;
}

// 采购商品
export interface TopPurchaseProduct {
  name: string;
  purchase: number;
  purchasePercentage: string;
  invoiceCount: number;
  mainSupplier: string;
  supplierSaleAmount: number;
}

// 发票数据统计
export interface InvoiceStats {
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
export interface TaxRateStats {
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
export interface ServiceExpense {
  serviceType: string;
  supplier: string;
  months: {
    [key: string]: number;
  };
}

// 供应商/客户汇总分析
export interface PartnerSummary {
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
export interface PartnerDetail {
  name: string;
  totalAmount: number;
  invoiceCount: number;
  amountPercentage: string;
  relationType: string;
  lastTransactionDate: string;
}

// 股东信息
export interface ShareholderInfo {
  name: string;
  type: string;
  contributionRatio: string;
  contributionAmount: string;
}

// 对外投资信息
export interface InvestmentInfo {
  companyName: string;
  creditCode: string;
  registeredCapital: string;
  investmentRatio: string;
  status: string;
  type: string;
  contributionAmount: string;
}

// 高管信息
export interface ExecutiveInfo {
  name: string;
  position: string;
}

// 企业变更信息
export interface CompanyChange {
  changeItem: string;
  beforeContent: string;
  afterContent: string;
  changeDate: string;
}

// 对外股东信息
export interface ExternalShareholder {
  companyName: string;
  creditCode: string;
  registeredCapital: string;
  investmentRatio: string;
  status: string;
  type: string;
  contributionAmount: string;
}

// 对外高管信息
export interface ExternalExecutive {
  companyName: string;
  registeredCapital: string;
  status: string;
  type: string;
  position: string;
}

export interface ReportData {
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

export interface GenerateReportParams {
  startDate?: string;
  endDate?: string;
  companyName?: string;
  includeAiAnalysis?: boolean;
  reportType: 'pdf' | 'preview';
}

export interface ReportValidationResult {
  valid: boolean;
  errors: string[];
}
