# 发票分析系统

一个基于人工智能的发票数据分析平台，支持发票导入、管理、AI分析和报告生成。

## 🚀 功能特性

- 📄 **发票管理**：支持批量导入发票数据，支持多种格式
- 🤖 **AI分析**：集成DeepSeek大模型，提供智能分析功能
  - 企业行业判断
  - 供应商风险评估
  - 自定义问题分析
- 📊 **数据分析**：提供可视化数据分析和统计报表
- 📋 **报告生成**：自动生成PDF格式的分析报告
- 🎨 **现代化UI**：基于React + TypeScript的现代化用户界面

## 🛠️ 技术栈

### 后端
- **Node.js** + **Express** + **TypeScript**
- **SQLite** 数据库
- **DeepSeek AI** 集成
- **Multer** 文件上传

### 前端
- **React** + **TypeScript** + **Vite**
- **Material-UI** 组件库
- **Axios** HTTP客户端
- **Chart.js** 图表库

## 📋 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0
- SQLite3

## 🏗️ 快速开始

### 方式一：使用Docker（推荐）

```bash
# 克隆项目
git clone https://github.com/luyao-guet/tax_summary.git
cd tax_summary

# 启动服务
docker-compose up -d

# 访问应用
# 前端: http://localhost:5173
# 后端API: http://localhost:3001
```

### 方式二：本地开发

#### 1. 后端设置

```bash
cd backend

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，添加你的 DeepSeek API 密钥

# 初始化数据库
npm run init-db

# 启动开发服务器
npm run dev
```

#### 2. 前端设置

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

#### 3. 访问应用

- 前端界面：http://localhost:5173
- 后端API：http://localhost:3001

## 🔧 配置说明

### 环境变量

创建 `.env` 文件在 `backend/` 目录下：

```bash
# DeepSeek API 配置
DEEPSEEK_API_KEY=your_api_key_here

# 服务器配置
PORT=3001
NODE_ENV=development

# 数据库配置
DATABASE_PATH=./database/invoice_analysis.db
```

### 获取DeepSeek API密钥

1. 访问 [DeepSeek平台](https://platform.deepseek.com/)
2. 注册账户并获取API密钥
3. 将密钥添加到环境变量中

## 📖 使用指南

### 1. 数据导入

系统支持以下数据格式：
- JSON格式发票数据
- Excel格式报告导出

### 2. AI分析功能

- **行业判断**：根据发票数据自动识别企业所属行业
- **风险评估**：评估供应商的潜在风险
- **自定义分析**：提出具体问题获取AI分析结果

### 3. 报告生成

系统可以自动生成包含以下内容的PDF报告：
- 数据统计概览
- 趋势分析图表
- AI分析结果
- 风险评估报告

## 📁 项目结构

```
tax_summary/
├── backend/                    # 后端代码
│   ├── src/
│   │   ├── controllers/        # 控制器
│   │   ├── services/           # 业务逻辑服务
│   │   ├── routes/             # 路由定义
│   │   └── middleware/         # 中间件
│   ├── database/               # 数据库文件
│   └── uploads/                # 文件上传目录
├── frontend/                   # 前端代码
│   ├── src/
│   │   ├── components/         # React组件
│   │   ├── pages/              # 页面组件
│   │   └── services/           # API服务
│   └── public/                 # 静态资源
├── database/                   # 数据库初始化脚本
└── docs/                       # 项目文档
```

## 🔄 开发命令

### 后端

```bash
cd backend

# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 运行测试
npm test

# 初始化数据库
npm run init-db
```

### 前端

```bash
cd frontend

# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 代码检查
npm run lint
```

## 🐳 Docker 部署

### 使用 Docker Compose

```yaml
# docker-compose.yml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - DEEPSEEK_API_KEY=${DEEPSEEK_API_KEY}
    volumes:
      - ./backend/uploads:/app/uploads
      - ./database:/app/database

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    depends_on:
      - backend
```

### 单独构建

```bash
# 构建后端镜像
cd backend
docker build -t invoice-backend .

# 构建前端镜像
cd frontend
docker build -t invoice-frontend .
```

## 📊 API 文档

详细的API文档请参考 [API文档](./docs/api.md)

主要接口：
- `GET /api/health` - 健康检查
- `POST /api/invoices/import` - 导入发票数据
- `GET /api/invoices` - 获取发票列表
- `POST /api/ai/analyze` - AI分析
- `GET /api/reports/generate` - 生成报告

## 🤝 贡献指南

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系方式

项目维护者：luyao-guet

如有问题，请通过以下方式联系：
- 提交 [Issue](https://github.com/luyao-guet/tax_summary/issues)
- 发送邮件至项目维护者

## 🙏 致谢

感谢以下开源项目和服务的支持：
- [DeepSeek](https://platform.deepseek.com/) - 提供AI分析能力
- [Node.js](https://nodejs.org/) - JavaScript运行时
- [React](https://reactjs.org/) - 前端框架
- [Express](https://expressjs.com/) - Web框架
- [SQLite](https://sqlite.org/) - 数据库
