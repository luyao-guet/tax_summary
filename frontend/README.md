# 发票分析系统前端

基于 React + TypeScript + Vite 的现代化单页应用，提供发票数据可视化管理、AI分析交互和报告展示功能。

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 配置环境变量

创建 `.env` 文件：

```bash
# API 基础 URL
VITE_API_BASE_URL=http://localhost:3001/api

# 应用配置
VITE_APP_TITLE=发票分析系统
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:5173` 启动。

### 构建生产版本

```bash
# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 📖 功能特性

### 🎨 用户界面
- **响应式设计**：支持桌面端和移动端访问
- **现代化UI**：基于 Material-UI 组件库
- **直观导航**：清晰的页面布局和导航结构

### 📊 数据可视化
- **仪表板**：实时显示关键指标和统计数据
- **图表展示**：多种图表类型展示数据趋势
- **数据表格**：可排序、可筛选的数据展示

### 🤖 AI 分析交互
- **行业判断**：智能识别企业所属行业
- **风险评估**：供应商风险可视化展示
- **自定义问答**：自然语言交互式分析

### 📋 报告管理
- **在线预览**：PDF 报告在线预览
- **一键下载**：支持报告下载和导出
- **历史记录**：查看历史报告记录

## 🛠️ 开发指南

### 项目结构

```
frontend/
├── src/
│   ├── components/             # 可复用组件
│   │   ├── ErrorBoundary.tsx   # 错误边界组件
│   │   └── Layout.tsx          # 布局组件
│   ├── pages/                  # 页面组件
│   │   ├── Dashboard.tsx       # 仪表板页面
│   │   ├── InvoiceManagement.tsx # 发票管理页面
│   │   ├── DataAnalysis.tsx    # 数据分析页面
│   │   ├── AIAnalysis.tsx      # AI分析页面
│   │   └── ReportGeneration.tsx # 报告生成页面
│   ├── services/               # API 服务层
│   │   └── api.ts              # API 客户端
│   ├── types/                  # TypeScript 类型定义
│   │   └── report.ts           # 报告类型
│   ├── utils/                  # 工具函数
│   ├── App.tsx                 # 主应用组件
│   ├── main.tsx                # 应用入口
│   └── index.css               # 全局样式
├── public/                     # 静态资源
├── dist/                       # 构建输出目录
├── package.json                # 项目配置
├── vite.config.ts              # Vite 配置
├── tsconfig.json               # TypeScript 配置
└── README.md                   # 项目文档
```

### 主要组件

#### 页面组件

- **Dashboard** (`/dashboard`): 系统概览和关键指标展示
- **InvoiceManagement** (`/invoices`): 发票数据导入、管理和查看
- **DataAnalysis** (`/analysis`): 数据统计和趋势分析
- **AIAnalysis** (`/ai`): AI 智能分析功能
- **ReportGeneration** (`/reports`): 报告生成和下载

#### 核心服务

```typescript
// API 服务示例
import api from './services/api';

// 获取发票列表
const invoices = await api.getInvoices({ page: 1, limit: 10 });

// AI 分析
const analysis = await api.analyzeInvoice(invoiceData);

// 生成报告
const report = await api.generateReport({ type: 'monthly', year: 2025, month: 1 });
```

## 🔧 开发命令

```bash
# 安装依赖
npm install

# 启动开发服务器（带热重载）
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 代码检查
npm run lint

# 代码格式化
npm run format

# 类型检查
npm run type-check
```

## 🐳 Docker 部署

### 使用 Docker Compose

```yaml
version: '3.8'
services:
  invoice-frontend:
    build: .
    ports:
      - "5173:5173"
    environment:
      - VITE_API_BASE_URL=http://localhost:3001/api
    restart: unless-stopped
```

### 构建 Docker 镜像

```bash
# 构建镜像
docker build -t invoice-frontend .

# 运行容器
docker run -d \
  --name invoice-frontend \
  -p 5173:5173 \
  -e VITE_API_BASE_URL=http://your-backend-url:3001/api \
  invoice-frontend
```

## 🔧 配置说明

### 环境变量

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `VITE_API_BASE_URL` | `http://localhost:3001/api` | 后端 API 基础 URL |
| `VITE_APP_TITLE` | `发票分析系统` | 应用标题 |

### Vite 配置

项目使用 Vite 作为构建工具，主要配置在 `vite.config.ts`：

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
})
```

## 🎨 UI 组件库

项目使用 Material-UI (MUI) 作为主要组件库：

### 主要组件

- **Layout**: `Container`, `Grid`, `Paper`
- **Navigation**: `AppBar`, `Drawer`, `Tabs`
- **Data Display**: `Table`, `Card`, `Chip`
- **Inputs**: `TextField`, `Select`, `Button`
- **Feedback**: `CircularProgress`, `Alert`, `Snackbar`

### 主题定制

```typescript
// src/theme.ts
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

export default theme;
```

## 📊 图表库

使用 Chart.js 进行数据可视化：

```typescript
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);
```

## 🔄 状态管理

项目使用 React Hooks 进行状态管理：

- **useState**: 组件内部状态
- **useEffect**: 副作用处理
- **useContext**: 全局状态共享
- **自定义 Hooks**: 业务逻辑复用

## 🧪 测试

```bash
# 运行单元测试
npm run test

# 运行测试并生成覆盖率报告
npm run test:coverage

# E2E 测试
npm run test:e2e
```

## 🚀 部署

### 静态部署

构建后的 `dist` 目录可以部署到任何静态文件服务器：

```bash
# 构建
npm run build

# 部署到 Nginx
sudo cp -r dist/* /var/www/html/

# 或者使用 serve
npx serve dist
```

### 环境变量配置

生产环境通过环境变量配置：

```bash
# 生产环境变量
VITE_API_BASE_URL=https://api.yourdomain.com/api
VITE_APP_TITLE=生产环境发票分析系统
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

MIT License
