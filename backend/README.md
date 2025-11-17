# 发票分析系统后端

基于 Node.js + Express + TypeScript 的 REST API 服务，提供发票数据管理、AI分析和报告生成功能。

## 🚀 快速开始

### 1. 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0
- SQLite3

### 2. 安装依赖

```bash
npm install
```

### 3. 环境配置

#### 创建环境变量文件

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置以下变量：

```bash
# DeepSeek API 配置
DEEPSEEK_API_KEY=your_api_key_here

# 服务器配置
PORT=3001
NODE_ENV=development

# 数据库配置
DATABASE_PATH=./database/invoice_analysis.db

# 文件上传配置
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760  # 10MB
```

#### 获取 DeepSeek API 密钥

1. 访问 [DeepSeek 平台](https://platform.deepseek.com/)
2. 注册账户并创建 API 密钥
3. 将密钥添加到 `.env` 文件中的 `DEEPSEEK_API_KEY`

### 4. 初始化数据库

```bash
# 初始化数据库表结构
npm run init-db
```

### 5. 启动服务

#### 开发模式（推荐）

```bash
npm run dev
```

#### 生产模式

```bash
# 构建 TypeScript
npm run build

# 启动生产服务器
npm start
```

服务将在 `http://localhost:3001` 启动。

## 📖 API 文档

### 基础接口

#### 健康检查
```http
GET /api/health
```

响应示例：
```json
{
  "status": "ok",
  "timestamp": "2025-01-17T10:30:00.000Z",
  "version": "1.0.0"
}
```

### 发票管理接口

#### 导入发票数据
```http
POST /api/invoices/import
Content-Type: application/json
```

请求体示例：
```json
{
  "invoices": [
    {
      "invoiceNumber": "FP001",
      "supplierName": "ABC公司",
      "amount": 1000.00,
      "date": "2025-01-15",
      "taxAmount": 60.00
    }
  ]
}
```

#### 获取发票列表
```http
GET /api/invoices?page=1&limit=10&supplier=ABC公司
```

#### 获取发票详情
```http
GET /api/invoices/:id
```

#### 删除发票
```http
DELETE /api/invoices/:id
```

### AI 分析接口

#### 企业行业判断
```http
POST /api/ai/industry
Content-Type: application/json
```

请求体：
```json
{
  "supplierName": "ABC科技有限公司",
  "invoiceData": [...]
}
```

#### 供应商风险评估
```http
GET /api/ai/supplier-risk/:supplierName
```

#### 自定义问题分析
```http
POST /api/ai/custom-question
Content-Type: application/json
```

请求体：
```json
{
  "question": "这个供应商的付款周期是怎样的？",
  "context": "发票数据和供应商信息"
}
```

### 数据分析接口

#### 获取统计数据
```http
GET /api/analysis/stats?period=month&year=2025
```

#### 获取趋势数据
```http
GET /api/analysis/trends?type=amount&period=quarter
```

### 报告生成接口

#### 生成 PDF 报告
```http
GET /api/reports/generate?type=monthly&year=2025&month=1
```

#### 获取报告列表
```http
GET /api/reports
```

## 🐳 Docker 部署

### 使用 Docker Compose

```yaml
version: '3.8'
services:
  invoice-backend:
    build: .
    ports:
      - "3001:3001"
    environment:
      - DEEPSEEK_API_KEY=${DEEPSEEK_API_KEY}
      - NODE_ENV=production
    volumes:
      - ./database:/app/database
      - ./uploads:/app/uploads
    restart: unless-stopped
```

### 构建 Docker 镜像

```bash
# 构建镜像
docker build -t invoice-backend .

# 运行容器
docker run -d \
  --name invoice-backend \
  -p 3001:3001 \
  -e DEEPSEEK_API_KEY=your_api_key \
  -v $(pwd)/database:/app/database \
  -v $(pwd)/uploads:/app/uploads \
  invoice-backend
```

## 🔧 开发命令

```bash
# 安装依赖
npm install

# 开发模式启动（带热重载）
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 运行测试
npm test

# 代码检查
npm run lint

# 格式化代码
npm run format

# 初始化数据库
npm run init-db

# 清理构建文件
npm run clean
```

## 📁 项目结构

```
backend/
├── src/
│   ├── controllers/           # 请求控制器
│   │   ├── aiController.ts    # AI分析控制器
│   │   ├── analysisController.ts # 数据分析控制器
│   │   ├── invoiceController.ts  # 发票管理控制器
│   │   └── reportController.ts   # 报告生成控制器
│   ├── services/              # 业务逻辑服务
│   │   ├── database.ts        # 数据库服务
│   │   ├── deepSeekService.ts # DeepSeek AI服务
│   │   └── reportService.ts   # 报告生成服务
│   ├── routes/                # 路由定义
│   │   ├── aiRoutes.ts        # AI分析路由
│   │   ├── analysisRoutes.ts  # 数据分析路由
│   │   ├── invoiceRoutes.ts   # 发票管理路由
│   │   └── reportRoutes.ts    # 报告生成路由
│   ├── middleware/            # 中间件
│   │   └── upload.ts          # 文件上传中间件
│   ├── models/                # 数据模型
│   ├── utils/                 # 工具函数
│   └── index.ts               # 应用入口
├── database/                  # 数据库文件和脚本
├── uploads/                   # 文件上传目录
├── dist/                      # 编译输出目录
├── .env.example               # 环境变量示例
├── package.json               # 项目配置
├── tsconfig.json              # TypeScript配置
└── README.md                  # 项目文档
```

## 🔒 安全说明

- API 密钥请妥善保管，不要提交到版本控制系统
- 生产环境建议使用 HTTPS
- 文件上传限制大小为 10MB
- 支持的文件类型：JSON, Excel

## 🐛 故障排除

### 常见问题

1. **DeepSeek API 调用失败**
   - 检查 API 密钥是否正确
   - 确认网络连接正常
   - 查看 API 额度是否充足

2. **数据库连接失败**
   - 确保数据库文件存在
   - 检查文件权限
   - 运行 `npm run init-db` 初始化数据库

3. **文件上传失败**
   - 检查 uploads 目录权限
   - 确认文件大小不超过限制
   - 查看服务器磁盘空间

### 日志查看

```bash
# 查看应用日志
npm run logs

# 查看错误日志
tail -f logs/error.log
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

MIT License

