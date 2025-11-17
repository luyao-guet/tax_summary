import { Router } from 'express';
import { InvoiceController } from '../controllers/invoiceController';
import { upload, uploadJson, handleUploadError } from '../middleware/upload';

const router = Router();

console.log('创建发票路由...');

// 添加请求日志中间件
router.use((req, res, next) => {
  console.log(`发票路由请求: ${req.method} ${req.path}`);
  next();
});

// 发票相关路由
router.post('/import-json',
  uploadJson.single('file'),
  handleUploadError,
  InvoiceController.importInvoicesFromJSON
);

router.post('/import',
  upload.single('file'),
  handleUploadError,
  InvoiceController.importInvoices
);

// 路由顺序很重要：静态路由在前，动态路由在后
router.get('/',
  InvoiceController.getInvoices
);

// 专门处理/stats路由
router.get('/stats', InvoiceController.getInvoiceStats);

// 处理ID相关的路由 - 这些必须在最后
router.get('/:id',
  InvoiceController.getInvoiceById
);

router.put('/:id',
  InvoiceController.updateInvoice
);

router.delete('/:id',
  InvoiceController.deleteInvoice
);

export default router;
