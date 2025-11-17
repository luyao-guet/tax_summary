import { Request, Response } from 'express';
import reportService from '../services/reportService';

interface GenerateReportRequest {
  startDate?: string;
  endDate?: string;
  companyName?: string;
  includeAiAnalysis?: boolean;
  reportType?: 'pdf' | 'preview';
}

export class ReportController {
  // 生成PDF报告
  static async generatePdfReport(req: Request, res: Response) {
    try {
      const params: GenerateReportRequest = req.body;

      // 参数验证
      if (!params.reportType || !['pdf', 'preview'].includes(params.reportType)) {
        return res.status(400).json({
          error: '无效的报告类型，必须是 "pdf" 或 "preview"'
        });
      }

      // 日期格式验证
      if (params.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(params.startDate)) {
        return res.status(400).json({
          error: '开始日期格式无效，请使用 YYYY-MM-DD 格式'
        });
      }

      if (params.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(params.endDate)) {
        return res.status(400).json({
          error: '结束日期格式无效，请使用 YYYY-MM-DD 格式'
        });
      }

      // 获取报告数据
      const reportData = await reportService.getReportData({
        startDate: params.startDate,
        endDate: params.endDate,
        companyName: params.companyName,
        includeAiAnalysis: params.includeAiAnalysis
      });

      if (params.reportType === 'preview') {
        // 返回预览数据
        return res.json({
          success: true,
          data: reportData
        });
      }

      // 生成PDF
      const pdfBuffer = await reportService.generatePdfReport(reportData);

      // 设置响应头
      const fileName = `${reportData.title}_${new Date().toISOString().split('T')[0]}.pdf`;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);
      res.setHeader('Content-Length', pdfBuffer.length);

      // 发送PDF文件
      res.send(pdfBuffer);

    } catch (error) {
      console.error('生成报告失败:', error);
      res.status(500).json({
        error: '报告生成失败，请稍后重试'
      });
    }
  }

  // 获取报告预览数据
  static async getReportPreview(req: Request, res: Response) {
    try {
      const { startDate, endDate, companyName, includeAiAnalysis } = req.query;

      console.log('控制器开始获取报告数据，参数:', { startDate, endDate, companyName, includeAiAnalysis });

      // 获取报告数据
      const reportData = await reportService.getReportData({
        startDate: startDate as string,
        endDate: endDate as string,
        companyName: companyName as string,
        includeAiAnalysis: includeAiAnalysis === 'true'
      });

      console.log('控制器获取到报告数据，字段数:', Object.keys(reportData).length);

      res.json({
        success: true,
        data: reportData
      });

    } catch (error) {
      console.error('获取报告预览失败:', error);
      res.status(500).json({
        error: '获取报告预览失败'
      });
    }
  }

  // 获取报告模板列表
  static async getReportTemplates(req: Request, res: Response) {
    try {
      // 报告模板列表
      const templates = [
        {
          id: 'comprehensive',
          name: '综合分析报告',
          description: '包含完整的数据统计、趋势分析和AI智能分析',
          features: [
            '基础数据统计',
            '交易伙伴分析',
            '月度趋势图表',
            'AI智能分析（可选）'
          ]
        },
        {
          id: 'basic',
          name: '基础统计报告',
          description: '基础的发票数据统计报告',
          features: [
            '基础数据统计',
            '交易伙伴分析',
            '月度趋势图表'
          ]
        },
        {
          id: 'trend',
          name: '趋势分析报告',
          description: '专注于数据趋势和变化分析',
          features: [
            '月度趋势图表',
            '环比分析',
            '预测分析'
          ]
        }
      ];

      res.json({
        success: true,
        data: templates
      });

    } catch (error) {
      console.error('获取报告模板失败:', error);
      res.status(500).json({
        error: '获取报告模板失败'
      });
    }
  }

  // 验证报告参数
  static async validateReportParams(req: Request, res: Response) {
    try {
      const { startDate, endDate, companyName } = req.body;

      const errors: string[] = [];

      // 日期验证
      if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
        errors.push('开始日期格式无效，请使用 YYYY-MM-DD 格式');
      }

      if (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
        errors.push('结束日期格式无效，请使用 YYYY-MM-DD 格式');
      }

      if (startDate && endDate && startDate > endDate) {
        errors.push('开始日期不能晚于结束日期');
      }

      // 公司名称验证
      if (companyName && companyName.length > 100) {
        errors.push('公司名称长度不能超过100个字符');
      }

      res.json({
        success: true,
        valid: errors.length === 0,
        errors
      });

    } catch (error) {
      console.error('参数验证失败:', error);
      res.status(500).json({
        error: '参数验证失败'
      });
    }
  }
}
