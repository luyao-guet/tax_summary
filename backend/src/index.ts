import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import databaseService from './services/database';
import invoiceRoutes from './routes/invoiceRoutes';
import aiRoutes from './routes/aiRoutes';
import reportRoutes from './routes/reportRoutes';
import analysisRoutes from './routes/analysisRoutes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// API routes
console.log('注册发票路由...');
app.use('/api/invoices', invoiceRoutes);
console.log('发票路由已注册');

app.use('/api/ai', aiRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/analysis', analysisRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: '发票分析系统后端服务运行正常' });
});

// 临时测试路由
app.get('/api/test', (req, res) => {
  res.json({ message: 'Test route works' });
});

// 临时测试报告路由
app.get('/api/test-report', async (req, res) => {
  try {
    console.log('测试报告路由被调用');
    const reportService = (await import('./services/reportService')).default;
    const data = await reportService.getReportData({
      startDate: '2019-07-01',
      endDate: '2020-06-30',
      companyName: '测试公司',
      includeAiAnalysis: true
    });
    console.log('测试报告数据获取成功，字段数:', Object.keys(data).length);
    res.json({ success: true, data });
  } catch (error) {
    console.error('测试报告路由错误:', error);
    res.status(500).json({ error: '测试失败' });
  }
});

// 临时测试统计路由
app.get('/api/test-stats', async (req, res) => {
  try {
    const stats = await databaseService.all(`
      SELECT
        COUNT(*) as totalInvoices,
        SUM(total_amount) as totalAmount,
        COUNT(DISTINCT buyer_name) as totalBuyers,
        COUNT(DISTINCT seller_name) as totalSellers,
        AVG(total_amount) as avgAmount,
        MAX(total_amount) as maxAmount,
        MIN(total_amount) as minAmount
      FROM invoices
    `);

    res.json({
      success: true,
      data: stats[0] || {}
    });
  } catch (error) {
    console.error('测试统计失败:', error);
    res.status(500).json({ error: '测试统计失败' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 初始化数据库连接并启动服务
async function startServer() {
  try {
    await databaseService.connect();

    app.listen(PORT, () => {
      console.log(`🚀 发票分析系统后端服务运行在端口 ${PORT}`);
      console.log(`📊 健康检查接口: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ 服务启动失败:', error);
    process.exit(1);
  }
}

startServer();

export default app;
