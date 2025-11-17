import { Request, Response } from 'express';
import deepSeekService from '../services/deepSeekService';
import databaseService from '../services/database';

export class AIController {
  /**
   * 企业行业判断
   */
  static async analyzeCompanyIndustry(req: Request, res: Response) {
    try {
      const { companyName, businessScope } = req.body;

      if (!companyName) {
        return res.status(400).json({ error: '企业名称不能为空' });
      }

      // 检查缓存
      const cacheKey = `industry_${companyName}`;
      const cached = await databaseService.get(
        'SELECT result FROM analysis_results WHERE analysis_type = ? AND target_entity = ? AND expires_at > datetime("now")',
        ['industry_analysis', cacheKey]
      );

      if (cached) {
        return res.json({
          success: true,
          data: JSON.parse(cached.result),
          cached: true
        });
      }

      // 调用AI分析
      const industry = await deepSeekService.analyzeCompanyIndustry(companyName, businessScope);

      const result = {
        companyName,
        industry,
        analyzedAt: new Date().toISOString()
      };

      // 缓存结果 (缓存7天)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      await databaseService.run(
        `INSERT OR REPLACE INTO analysis_results
         (analysis_type, target_entity, result, expires_at)
         VALUES (?, ?, ?, ?)`,
        ['industry_analysis', cacheKey, JSON.stringify(result), expiresAt.toISOString()]
      );

      res.json({
        success: true,
        data: result,
        cached: false
      });

    } catch (error: any) {
      console.error('企业行业分析失败:', error);
      res.status(500).json({
        error: '分析失败',
        message: error.message
      });
    }
  }

  /**
   * 供应商风险评估
   */
  static async analyzeSupplierRisk(req: Request, res: Response) {
    try {
      const { supplierId, supplierName } = req.params;

      if (!supplierName) {
        return res.status(400).json({ error: '供应商名称不能为空' });
      }

      // 获取供应商的交易数据
      const supplierStats = await databaseService.all(`
        SELECT
          COUNT(*) as totalInvoices,
          SUM(total_amount) as totalAmount,
          AVG(total_amount) as avgAmount,
          MIN(issue_date) as firstTransaction,
          MAX(issue_date) as lastTransaction
        FROM invoices
        WHERE seller_name = ?
      `, [supplierName]);

      if (!supplierStats[0] || supplierStats[0].totalInvoices === 0) {
        return res.status(404).json({ error: '未找到该供应商的交易记录' });
      }

      const stats = supplierStats[0];
      const transactionPeriod = stats.firstTransaction && stats.lastTransaction
        ? `${stats.firstTransaction} 至 ${stats.lastTransaction}`
        : '数据不足';

      // 检查缓存
      const cacheKey = `supplier_risk_${supplierName}`;
      const cached = await databaseService.get(
        'SELECT result FROM analysis_results WHERE analysis_type = ? AND target_entity = ? AND expires_at > datetime("now")',
        ['supplier_risk', cacheKey]
      );

      if (cached) {
        return res.json({
          success: true,
          data: JSON.parse(cached.result),
          cached: true
        });
      }

      // 调用AI分析
      const analysisData = {
        name: supplierName,
        totalInvoices: stats.totalInvoices,
        totalAmount: stats.totalAmount || 0,
        avgAmount: stats.avgAmount || 0,
        transactionPeriod
      };

      const riskAnalysis = await deepSeekService.analyzeSupplierRisk(analysisData);

      const result = {
        supplierName,
        ...analysisData,
        ...riskAnalysis,
        analyzedAt: new Date().toISOString()
      };

      // 缓存结果 (缓存3天)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 3);

      await databaseService.run(
        `INSERT OR REPLACE INTO analysis_results
         (analysis_type, target_entity, result, expires_at)
         VALUES (?, ?, ?, ?)`,
        ['supplier_risk', cacheKey, JSON.stringify(result), expiresAt.toISOString()]
      );

      res.json({
        success: true,
        data: result,
        cached: false
      });

    } catch (error: any) {
      console.error('供应商风险分析失败:', error);
      res.status(500).json({
        error: '分析失败',
        message: error.message
      });
    }
  }

  /**
   * 企业经营状况分析
   */
  static async analyzeBusinessStatus(req: Request, res: Response) {
    try {
      const { companyName, companyType } = req.params; // buyer 或 seller

      if (!companyName || !companyType) {
        return res.status(400).json({ error: '企业名称和类型不能为空' });
      }

      const field = companyType === 'buyer' ? 'buyer_name' : 'seller_name';

      // 获取企业交易数据
      const companyStats = await databaseService.all(`
        SELECT
          COUNT(*) as totalInvoices,
          SUM(total_amount) as totalAmount,
          strftime('%Y-%m', issue_date) as month,
          SUM(total_amount) as monthlyAmount
        FROM invoices
        WHERE ${field} = ?
        GROUP BY strftime('%Y-%m', issue_date)
        ORDER BY month DESC
        LIMIT 12
      `, [companyName]);

      if (!companyStats || companyStats.length === 0) {
        return res.status(404).json({ error: '未找到该企业的交易记录' });
      }

      const totalInvoices = companyStats.reduce((sum, item) => sum + item.totalInvoices, 0);
      const totalAmount = companyStats.reduce((sum, item) => sum + item.totalAmount, 0);

      // 获取主要供应商/客户
      const partnerField = companyType === 'buyer' ? 'seller_name' : 'buyer_name';
      const partners = await databaseService.all(`
        SELECT
          ${partnerField} as name,
          SUM(total_amount) as amount,
          COUNT(*) as count
        FROM invoices
        WHERE ${field} = ?
        GROUP BY ${partnerField}
        ORDER BY amount DESC
        LIMIT 5
      `, [companyName]);

      // 检查缓存
      const cacheKey = `business_status_${companyType}_${companyName}`;
      const cached = await databaseService.get(
        'SELECT result FROM analysis_results WHERE analysis_type = ? AND target_entity = ? AND expires_at > datetime("now")',
        ['business_status', cacheKey]
      );

      if (cached) {
        return res.json({
          success: true,
          data: JSON.parse(cached.result),
          cached: true
        });
      }

      // 准备分析数据
      const monthlyTrend = companyStats.map(item => ({
        month: item.month,
        amount: item.monthlyAmount
      }));

      const topPartners = partners.map(p => ({
        name: p.name,
        amount: p.amount
      }));

      const analysisData = {
        name: companyName,
        totalInvoices,
        totalAmount,
        monthlyTrend,
        topSuppliers: companyType === 'buyer' ? topPartners : [],
        topCustomers: companyType === 'seller' ? topPartners : []
      };

      // 调用AI分析
      const businessAnalysis = await deepSeekService.analyzeBusinessStatus(analysisData);

      const result = {
        companyName,
        companyType,
        ...analysisData,
        ...businessAnalysis,
        analyzedAt: new Date().toISOString()
      };

      // 缓存结果 (缓存1天)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 1);

      await databaseService.run(
        `INSERT OR REPLACE INTO analysis_results
         (analysis_type, target_entity, result, expires_at)
         VALUES (?, ?, ?, ?)`,
        ['business_status', cacheKey, JSON.stringify(result), expiresAt.toISOString()]
      );

      res.json({
        success: true,
        data: result,
        cached: false
      });

    } catch (error: any) {
      console.error('企业经营状况分析失败:', error);
      res.status(500).json({
        error: '分析失败',
        message: error.message
      });
    }
  }

  /**
   * 自定义问题分析
   */
  static async analyzeCustomQuestion(req: Request, res: Response) {
    try {
      const { question, contextData } = req.body;

      if (!question) {
        return res.status(400).json({ error: '问题不能为空' });
      }

      // 调用AI分析
      const answer = await deepSeekService.analyzeCustomQuestion(question, contextData);

      res.json({
        success: true,
        data: {
          question,
          answer,
          analyzedAt: new Date().toISOString()
        }
      });

    } catch (error: any) {
      console.error('自定义问题分析失败:', error);
      res.status(500).json({
        error: '分析失败',
        message: error.message
      });
    }
  }

  /**
   * 检查AI服务状态
   */
  static async checkServiceStatus(req: Request, res: Response) {
    try {
      const isAvailable = await deepSeekService.checkServiceStatus();

      res.json({
        success: true,
        data: {
          service: 'DeepSeek AI',
          available: isAvailable,
          status: isAvailable ? 'online' : 'offline',
          checkedAt: new Date().toISOString()
        }
      });

    } catch (error: any) {
      console.error('AI服务状态检查失败:', error);
      res.status(500).json({
        error: '状态检查失败',
        message: error.message
      });
    }
  }

  /**
   * 获取分析历史记录
   */
  static async getAnalysisHistory(req: Request, res: Response) {
    try {
      const { page = 1, pageSize = 20, analysisType } = req.query;

      let sql = `
        SELECT id, analysis_type, target_entity, result, created_at
        FROM analysis_results
        WHERE 1=1
      `;
      const params: any[] = [];

      if (analysisType) {
        sql += ' AND analysis_type = ?';
        params.push(analysisType);
      }

      sql += ' ORDER BY created_at DESC';

      // 分页
      const offset = (Number(page) - 1) * Number(pageSize);
      sql += ' LIMIT ? OFFSET ?';
      params.push(Number(pageSize), offset);

      const results = await databaseService.all(sql, params);

      // 获取总数
      let countSql = 'SELECT COUNT(*) as total FROM analysis_results WHERE 1=1';
      const countParams: any[] = [];

      if (analysisType) {
        countSql += ' AND analysis_type = ?';
        countParams.push(analysisType);
      }

      const countResult = await databaseService.get(countSql, countParams);
      const total = countResult?.total || 0;

      // 解析结果
      const parsedResults = results.map(item => ({
        ...item,
        result: JSON.parse(item.result)
      }));

      res.json({
        success: true,
        data: parsedResults,
        pagination: {
          page: Number(page),
          pageSize: Number(pageSize),
          total,
          totalPages: Math.ceil(total / Number(pageSize))
        }
      });

    } catch (error: any) {
      console.error('获取分析历史失败:', error);
      res.status(500).json({
        error: '获取历史记录失败',
        message: error.message
      });
    }
  }
}

