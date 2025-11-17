# 发票分析系统后端

基于 Node.js + Express + TypeScript 的 REST API 服务。

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 配置环境变量

```bash
# 复制环境变量文件
cp .env.example .env

# 编辑 .env 文件，添加 DeepSeek API 密钥
# DEEPSEEK_API_KEY=你的API密钥
```

### 初始化数据库

```bash
npm run init-db
```

### 启动服务

```bash
npm run dev
```

服务将在 `http://localhost:3001` 启动。

## 📖 API 接口

- `GET /api/health` - 健康检查
- `POST /api/invoices/import` - 导入发票数据
- `GET /api/invoices` - 获取发票列表
- `POST /api/ai/analyze` - AI分析
- `GET /api/reports/generate` - 生成报告

详细 API 文档请参考 [API文档](../docs/api.md)。

