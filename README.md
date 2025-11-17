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

### 前端
- **React** + **TypeScript** + **Vite**
- **Material-UI** 组件库
- **Axios** HTTP客户端
- **Chart.js** 图表库

## 📋 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/luyao-guet/tax_summary.git
cd tax_summary
```

### 2. 配置环境变量

```bash
# 复制环境变量文件
cp backend/.env.example backend/.env

# 编辑 backend/.env 文件，添加 DeepSeek API 密钥
# DEEPSEEK_API_KEY=你的API密钥
```

### 3. 启动后端服务

```bash
cd backend

# 安装依赖
npm install

# 初始化数据库
npm run init-db

# 启动开发服务器
npm run dev
```

### 4. 启动前端服务（新终端窗口）

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 5. 访问应用

- **前端界面**：http://localhost:5173
- **后端API**：http://localhost:3001

## 📖 使用指南

### 获取 DeepSeek API 密钥

1. 访问 [DeepSeek 平台](https://platform.deepseek.com/)
2. 注册账户并创建 API 密钥
3. 将密钥添加到 `backend/.env` 文件中的 `DEEPSEEK_API_KEY`

### 基本操作

1. **导入发票数据**：在发票管理页面上传发票数据文件
2. **AI分析**：使用AI分析功能进行企业行业判断和风险评估
3. **数据分析**：查看统计图表和趋势分析
4. **报告生成**：生成PDF格式的分析报告

## 🔧 常见问题

### Q: 如何获取 DeepSeek API 密钥？
访问 [DeepSeek 平台](https://platform.deepseek.com/) 注册账户并创建 API 密钥。

### Q: 启动时出现端口占用错误？
修改 `backend/.env` 文件中的 `PORT` 配置，或停止占用该端口的其他程序。

### Q: 前端无法连接后端？
确保后端服务正在运行（http://localhost:3001），并检查防火墙设置。

### Q: 数据库初始化失败？
确保 SQLite3 已安装，删除 `backend/database/` 目录后重新运行 `npm run init-db`。

## 📞 技术支持

如有问题，请查看项目文档或提交 [GitHub Issue](https://github.com/luyao-guet/tax_summary/issues)。
