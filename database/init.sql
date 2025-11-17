-- 发票分析系统数据库初始化脚本

-- 创建发票主表
CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_type TEXT NOT NULL,           -- 发票类型
  invoice_number TEXT UNIQUE NOT NULL,  -- 发票号码
  issue_date DATE NOT NULL,             -- 开票日期
  buyer_name TEXT NOT NULL,             -- 购买方名称
  buyer_tax_id TEXT,                    -- 购买方统一社会信用代码/纳税人识别号
  seller_name TEXT NOT NULL,            -- 销售方名称
  seller_tax_id TEXT,                   -- 销售方统一社会信用代码/纳税人识别号
  total_amount DECIMAL(12,2) NOT NULL,  -- 价税合计（小写）
  total_amount_chinese TEXT,            -- 价税合计（大写）
  tax_amount DECIMAL(12,2),             -- 税额合计
  remarks TEXT,                         -- 备注
  issuer TEXT,                          -- 开票人
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建发票明细表
CREATE TABLE IF NOT EXISTS invoice_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id INTEGER NOT NULL,
  item_name TEXT NOT NULL,              -- 项目名称
  specification TEXT,                   -- 规格型号
  unit TEXT,                            -- 单位
  quantity DECIMAL(10,2),               -- 数量
  unit_price DECIMAL(10,2),             -- 单价
  amount DECIMAL(12,2) NOT NULL,        -- 金额（不含税）
  tax_rate DECIMAL(5,2),                -- 税率/征收率
  tax_amount DECIMAL(12,2),             -- 税额
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

-- 创建分析结果缓存表
CREATE TABLE IF NOT EXISTS analysis_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  analysis_type TEXT NOT NULL,          -- 分析类型 (industry_analysis, risk_assessment, etc.)
  target_entity TEXT NOT NULL,          -- 分析对象 (企业名称、发票ID等)
  result TEXT NOT NULL,                 -- AI分析结果 (JSON格式)
  prompt_used TEXT,                     -- 使用的提示词
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME,                  -- 缓存过期时间
  UNIQUE(analysis_type, target_entity)
);

-- 创建分析报告表
CREATE TABLE IF NOT EXISTS analysis_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_name TEXT NOT NULL,            -- 报告名称
  report_type TEXT NOT NULL,            -- 报告类型
  date_range TEXT,                      -- 分析时间范围
  summary_data TEXT,                    -- 汇总数据 (JSON格式)
  analysis_results TEXT,                -- 分析结果 (JSON格式)
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_invoices_buyer_name ON invoices(buyer_name);
CREATE INDEX IF NOT EXISTS idx_invoices_seller_name ON invoices(seller_name);
CREATE INDEX IF NOT EXISTS idx_invoices_issue_date ON invoices(issue_date);
CREATE INDEX IF NOT EXISTS idx_invoice_details_invoice_id ON invoice_details(invoice_id);
CREATE INDEX IF NOT EXISTS idx_analysis_results_type_entity ON analysis_results(analysis_type, target_entity);

-- 插入一些测试数据（可选）
-- INSERT INTO invoices (invoice_type, invoice_number, issue_date, buyer_name, seller_name, total_amount)
-- VALUES ('电子发票', 'TEST001', '2024-01-01', '测试购买方公司', '测试销售方公司', 1000.00);
