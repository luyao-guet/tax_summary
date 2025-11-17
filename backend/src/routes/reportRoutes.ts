import { Router } from 'express';
import { ReportController } from '../controllers/reportController';

const router = Router();

// 报告相关路由
router.post('/generate',
  ReportController.generatePdfReport
);

router.get('/preview',
  ReportController.getReportPreview
);

router.get('/templates',
  ReportController.getReportTemplates
);

router.post('/validate',
  ReportController.validateReportParams
);

export default router;
