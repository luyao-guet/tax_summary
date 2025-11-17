import multer from 'multer';
import path from 'path';
import fs from 'fs';

// 确保上传目录存在
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 配置multer存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // 生成唯一文件名
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `invoice-${uniqueSuffix}${ext}`);
  }
});

// 文件过滤器
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // 只允许Excel文件
  const allowedMimes = [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel.sheet.macroEnabled.12'
  ];

  const allowedExtensions = ['.xls', '.xlsx'];

  const mimeType = allowedMimes.includes(file.mimetype);
  const extension = allowedExtensions.includes(path.extname(file.originalname).toLowerCase());

  if (mimeType || extension) {
    cb(null, true);
  } else {
    cb(new Error('只允许上传Excel文件 (.xls, .xlsx)'));
  }
};

// JSON文件过滤器
const jsonFileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['application/json'];
  const allowedExtensions = ['.json'];

  const mimeType = allowedMimes.includes(file.mimetype);
  const extension = allowedExtensions.includes(path.extname(file.originalname).toLowerCase());

  if (mimeType || extension) {
    cb(null, true);
  } else {
    cb(new Error('只允许上传JSON文件 (.json)'));
  }
};

// 配置multer - Excel文件
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB限制
  }
});

// 配置multer - JSON文件
export const uploadJson = multer({
  storage,
  fileFilter: jsonFileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB限制
  }
});

// 错误处理中间件
export const handleUploadError = (error: any, req: any, res: any, next: any) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: '文件大小不能超过限制' });
    }
  }

  if (error.message.includes('只允许上传')) {
    return res.status(400).json({ error: error.message });
  }

  next(error);
};
