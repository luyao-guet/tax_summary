import { Router } from 'express';
import { AIController } from '../controllers/aiController';

const router = Router();

// AI分析相关路由
router.post('/industry', AIController.analyzeCompanyIndustry);
router.get('/supplier-risk/:supplierName', AIController.analyzeSupplierRisk);
router.get('/business-status/:companyType/:companyName', AIController.analyzeBusinessStatus);
router.post('/custom-question', AIController.analyzeCustomQuestion);
router.get('/status', AIController.checkServiceStatus);
router.get('/history', AIController.getAnalysisHistory);

export default router;

