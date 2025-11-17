import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';

class DatabaseService {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor() {
    this.dbPath = path.join(__dirname, '../../database/invoice_analysis.db');
    this.ensureDatabaseDirectory();
  }

  private ensureDatabaseDirectory(): void {
    const dbDir = path.dirname(this.dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
  }

  public async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          console.error('数据库连接失败:', err.message);
          reject(err);
        } else {
          console.log('✅ 数据库连接成功');
          this.initializeDatabase().then(resolve).catch(reject);
        }
      });
    });
  }

  private async initializeDatabase(): Promise<void> {
    try {
      // 创建发票主表
      await this.run(`
        CREATE TABLE IF NOT EXISTS invoices (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          invoice_type TEXT NOT NULL,
          invoice_number TEXT UNIQUE NOT NULL,
          issue_date DATE NOT NULL,
          buyer_name TEXT NOT NULL,
          buyer_tax_id TEXT,
          seller_name TEXT NOT NULL,
          seller_tax_id TEXT,
          total_amount DECIMAL(12,2) NOT NULL,
          total_amount_chinese TEXT,
          tax_amount DECIMAL(12,2),
          remarks TEXT,
          issuer TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 创建发票明细表
      await this.run(`
        CREATE TABLE IF NOT EXISTS invoice_details (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          invoice_id INTEGER NOT NULL,
          item_name TEXT NOT NULL,
          specification TEXT,
          unit TEXT,
          quantity DECIMAL(10,2),
          unit_price DECIMAL(10,2),
          amount DECIMAL(12,2) NOT NULL,
          tax_rate DECIMAL(5,2),
          tax_amount DECIMAL(12,2),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
        )
      `);

      // 创建分析结果缓存表
      await this.run(`
        CREATE TABLE IF NOT EXISTS analysis_results (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          analysis_type TEXT NOT NULL,
          target_entity TEXT NOT NULL,
          result TEXT NOT NULL,
          prompt_used TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          expires_at DATETIME,
          UNIQUE(analysis_type, target_entity)
        )
      `);

      // 创建性能优化索引
      await this.run(`CREATE INDEX IF NOT EXISTS idx_invoices_issue_date ON invoices(issue_date)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_invoices_buyer_name ON invoices(buyer_name)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_invoices_seller_name ON invoices(seller_name)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_invoices_invoice_number ON invoices(invoice_number)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_analysis_results_type_entity ON analysis_results(analysis_type, target_entity)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_analysis_results_created_at ON analysis_results(created_at)`);

      // 创建分析报告表
      await this.run(`
        CREATE TABLE IF NOT EXISTS analysis_reports (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          report_name TEXT NOT NULL,
          report_type TEXT NOT NULL,
          date_range TEXT,
          summary_data TEXT,
          analysis_results TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 创建索引
      await this.run(`CREATE INDEX IF NOT EXISTS idx_invoices_buyer_name ON invoices(buyer_name)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_invoices_seller_name ON invoices(seller_name)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_invoices_issue_date ON invoices(issue_date)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_invoice_details_invoice_id ON invoice_details(invoice_id)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_analysis_results_type_entity ON analysis_results(analysis_type, target_entity)`);

      console.log('✅ 数据库初始化完成');
    } catch (error) {
      console.error('❌ 数据库初始化失败:', error);
      throw error;
    }
  }

  public async run(sql: string, params: any[] = []): Promise<{ lastID: number; changes: number }> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未连接'));
        return;
      }

      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }

  public async get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未连接'));
        return;
      }

      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row as T);
        }
      });
    });
  }

  public async all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未连接'));
        return;
      }

      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows as T[]);
        }
      });
    });
  }

  public async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve();
        return;
      }

      this.db.close((err) => {
        if (err) {
          reject(err);
        } else {
          console.log('✅ 数据库连接已关闭');
          this.db = null;
          resolve();
        }
      });
    });
  }

  public getDb(): sqlite3.Database | null {
    return this.db;
  }
}

// 创建单例实例
const databaseService = new DatabaseService();

export default databaseService;
