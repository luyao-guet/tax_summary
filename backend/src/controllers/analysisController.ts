import { Request, Response } from 'express';
import databaseService from '../services/database';

interface MonthlyTrend {
  month: string;
  count: number;
  amount: number;
}

interface TopEntity {
  name: string;
  count: number;
  amount: number;
}

interface CategoryAnalysis {
  category: string;
  count: number;
  amount: number;
}

interface AnalysisData {
  totalInvoices: number;
  totalAmount: number;
  totalBuyers: number;
  totalSellers: number;
  avgAmount: number;
  maxAmount: number;
  minAmount: number;
  monthlyTrend: MonthlyTrend[];
  topBuyers: TopEntity[];
  topSellers: TopEntity[];
  categoryAnalysis: CategoryAnalysis[];
}

export class AnalysisController {
  // 获取数据分析结果
  static async getAnalysisData(req: Request, res: Response) {
    console.log('Analysis API called at', new Date().toISOString());
    try {
      // 获取基本统计信息
      console.log('Getting stats...');
      const stats = await databaseService.get(`
        SELECT
          COUNT(*) as totalInvoices,
          COALESCE(SUM(total_amount), 0) as totalAmount,
          COUNT(DISTINCT buyer_name) as totalBuyers,
          COUNT(DISTINCT seller_name) as totalSellers,
          COALESCE(AVG(total_amount), 0) as avgAmount,
          COALESCE(MAX(total_amount), 0) as maxAmount,
          COALESCE(MIN(total_amount), 0) as minAmount
        FROM invoices
      `);
      console.log('Stats result:', stats);

      // 获取月度趋势数据
      console.log('Getting monthly trend...');
      const monthlyTrend = await databaseService.all(`
        SELECT
          strftime('%Y-%m', issue_date) as month,
          COUNT(*) as count,
          COALESCE(SUM(total_amount), 0) as amount
        FROM invoices
        GROUP BY strftime('%Y-%m', issue_date)
        ORDER BY month
      `);
      console.log('Monthly trend result length:', monthlyTrend.length);

      // 获取主要采购商
      const topBuyers = await databaseService.all(`
        SELECT
          buyer_name as name,
          COUNT(*) as count,
          COALESCE(SUM(total_amount), 0) as amount
        FROM invoices
        GROUP BY buyer_name
        ORDER BY amount DESC
        LIMIT 10
      `);

      // 获取主要供应商
      const topSellers = await databaseService.all(`
        SELECT
          seller_name as name,
          COUNT(*) as count,
          COALESCE(SUM(total_amount), 0) as amount
        FROM invoices
        GROUP BY seller_name
        ORDER BY amount DESC
        LIMIT 10
      `);

      // 获取品类分析
      const categoryAnalysis = await databaseService.all(`
        SELECT
          CASE
            WHEN item_name LIKE '%软件%' OR item_name LIKE '%平台%' OR item_name LIKE '%系统%' THEN '软件服务'
            WHEN item_name LIKE '%服务器%' OR item_name LIKE '%电脑%' OR item_name LIKE '%设备%' THEN 'IT设备'
            WHEN item_name LIKE '%云服务%' OR item_name LIKE '%云%' THEN '云服务'
            WHEN item_name LIKE '%咨询%' OR item_name LIKE '%培训%' OR item_name LIKE '%技术%' THEN '技术服务'
            WHEN item_name LIKE '%广告%' OR item_name LIKE '%宣传%' THEN '广告服务'
            WHEN item_name LIKE '%物业%' OR item_name LIKE '%管理%' THEN '物业服务'
            WHEN item_name LIKE '%人力%' OR item_name LIKE '%招聘%' THEN '人力资源'
            WHEN item_name LIKE '%财务%' OR item_name LIKE '%审计%' THEN '财务服务'
            WHEN item_name LIKE '%办公%' OR item_name LIKE '%用品%' THEN '办公用品'
            ELSE '其他'
          END as category,
          COUNT(*) as count,
          COALESCE(SUM(id.amount), 0) as amount
        FROM invoice_details id
        INNER JOIN invoices i ON id.invoice_id = i.id
        GROUP BY
          CASE
            WHEN item_name LIKE '%软件%' OR item_name LIKE '%平台%' OR item_name LIKE '%系统%' THEN '软件服务'
            WHEN item_name LIKE '%服务器%' OR item_name LIKE '%电脑%' OR item_name LIKE '%设备%' THEN 'IT设备'
            WHEN item_name LIKE '%云服务%' OR item_name LIKE '%云%' THEN '云服务'
            WHEN item_name LIKE '%咨询%' OR item_name LIKE '%培训%' OR item_name LIKE '%技术%' THEN '技术服务'
            WHEN item_name LIKE '%广告%' OR item_name LIKE '%宣传%' THEN '广告服务'
            WHEN item_name LIKE '%物业%' OR item_name LIKE '%管理%' THEN '物业服务'
            WHEN item_name LIKE '%人力%' OR item_name LIKE '%招聘%' THEN '人力资源'
            WHEN item_name LIKE '%财务%' OR item_name LIKE '%审计%' THEN '财务服务'
            WHEN item_name LIKE '%办公%' OR item_name LIKE '%用品%' THEN '办公用品'
            ELSE '其他'
          END
        ORDER BY amount DESC
      `);

      const analysisData: AnalysisData = {
        totalInvoices: stats.totalInvoices || 0,
        totalAmount: Number(stats.totalAmount) || 0,
        totalBuyers: stats.totalBuyers || 0,
        totalSellers: stats.totalSellers || 0,
        avgAmount: Number(stats.avgAmount) || 0,
        maxAmount: Number(stats.maxAmount) || 0,
        minAmount: Number(stats.minAmount) || 0,
        monthlyTrend: monthlyTrend.map(item => ({
          month: item.month,
          count: item.count || 0,
          amount: Number(item.amount) || 0
        })),
        topBuyers: topBuyers.map(item => ({
          name: item.name,
          count: item.count || 0,
          amount: Number(item.amount) || 0
        })),
        topSellers: topSellers.map(item => ({
          name: item.name,
          count: item.count || 0,
          amount: Number(item.amount) || 0
        })),
        categoryAnalysis: categoryAnalysis.map(item => ({
          category: item.category,
          count: item.count || 0,
          amount: Number(item.amount) || 0
        }))
      };

      res.json({
        success: true,
        data: analysisData
      });

    } catch (error) {
      console.error('获取分析数据失败:', error);
      res.status(500).json({ error: '获取分析数据失败' });
    }
  }

  // 获取月度趋势数据
  static async getMonthlyTrend(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;

      let dateFilter = 'WHERE 1=1';
      const params: any[] = [];

      if (startDate) {
        dateFilter += ' AND issue_date >= ?';
        params.push(startDate);
      }

      if (endDate) {
        dateFilter += ' AND issue_date <= ?';
        params.push(endDate);
      }

      const query = `
        SELECT
          strftime('%Y-%m', issue_date) as month,
          COUNT(*) as count,
          COALESCE(SUM(total_amount), 0) as amount
        FROM invoices
        ${dateFilter}
        GROUP BY strftime('%Y-%m', issue_date)
        ORDER BY month
      `;

      const data = await databaseService.all(query, params);

      res.json({
        success: true,
        data: data.map(item => ({
          month: item.month,
          count: item.count || 0,
          amount: Number(item.amount) || 0
        }))
      });

    } catch (error) {
      console.error('获取月度趋势失败:', error);
      res.status(500).json({ error: '获取月度趋势失败' });
    }
  }

  // 获取企业排行榜
  static async getTopEntities(req: Request, res: Response) {
    try {
      const { type = 'buyers', limit = 10, startDate, endDate } = req.query;

      let dateFilter = 'WHERE 1=1';
      const params: any[] = [];

      if (startDate) {
        dateFilter += ' AND issue_date >= ?';
        params.push(startDate);
      }

      if (endDate) {
        dateFilter += ' AND issue_date <= ?';
        params.push(endDate);
      }

      const field = type === 'buyers' ? 'buyer_name' : 'seller_name';

      const query = `
        SELECT
          ${field} as name,
          COUNT(*) as count,
          COALESCE(SUM(total_amount), 0) as amount
        FROM invoices
        ${dateFilter}
        GROUP BY ${field}
        ORDER BY amount DESC
        LIMIT ?
      `;

      params.push(Number(limit));

      const data = await databaseService.all(query, params);

      res.json({
        success: true,
        data: data.map(item => ({
          name: item.name,
          count: item.count || 0,
          amount: Number(item.amount) || 0
        }))
      });

    } catch (error) {
      console.error('获取企业排行榜失败:', error);
      res.status(500).json({ error: '获取企业排行榜失败' });
    }
  }
}
