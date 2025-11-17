# 发票分析系统后端

## 环境配置

### 1. DeepSeek API配置

要使用AI分析功能，需要配置DeepSeek API密钥：

1. 访问 [DeepSeek平台](https://platform.deepseek.com/) 获取API密钥
2. 创建 `.env` 文件：
   ```bash
   DEEPSEEK_API_KEY=your_api_key_here
   PORT=3001
   NODE_ENV=development
   ```

### 2. 启动服务

```bash
# 安装依赖
npm install

# 开发模式启动
npm run dev

# 生产模式启动
npm run build
npm start
```

### 3. API接口

- **基础接口**: `GET /api/health` - 健康检查
- **发票管理**: `POST /api/invoices/import` - 导入发票
- **AI分析**: `POST /api/ai/industry` - 企业行业判断
- **AI分析**: `GET /api/ai/supplier-risk/:supplierName` - 供应商风险评估
- **AI分析**: `POST /api/ai/custom-question` - 自定义问题分析

## 技术栈

- Node.js + Express + TypeScript
- SQLite数据库
- DeepSeek AI集成
- Multer文件上传

