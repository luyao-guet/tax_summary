import { Router } from 'express';
import { AnalysisController } from '../controllers/analysisController';

const router = Router();

// 数据分析相关路由
router.get('/', (req, res) => {
  console.log('Analysis route hit at', new Date().toISOString());
  AnalysisController.getAnalysisData(req, res);
});

router.get('/monthly-trend',
  AnalysisController.getMonthlyTrend
);

router.get('/top-entities',
  AnalysisController.getTopEntities
);

export default router;

