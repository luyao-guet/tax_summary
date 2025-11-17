# 部署指南

本文档提供发票分析系统的完整部署指南，包括本地开发环境搭建、生产环境部署等。

## 目录

- [快速开始](#快速开始)
- [本地开发环境](#本地开发环境)
- [Docker 部署](#docker-部署)
- [生产环境部署](#生产环境部署)
- [Nginx 配置](#nginx-配置)
- [SSL 配置](#ssl-配置)
- [监控和日志](#监控和日志)
- [备份策略](#备份策略)
- [故障排除](#故障排除)

## 快速开始

### 使用 Docker Compose（推荐）

```bash
# 1. 克隆项目
git clone https://github.com/luyao-guet/tax_summary.git
cd tax_summary

# 2. 配置环境变量
cp backend/.env.example backend/.env
# 编辑 backend/.env，添加 DeepSeek API 密钥

# 3. 启动服务
docker-compose up -d

# 4. 访问应用
# 前端: http://localhost:5173
# 后端API: http://localhost:3001
```

### 本地开发环境

```bash
# 1. 安装依赖
cd backend && npm install
cd ../frontend && npm install

# 2. 配置环境变量
cp backend/.env.example backend/.env
# 编辑环境变量文件

# 3. 初始化数据库
cd backend && npm run init-db

# 4. 启动服务
# 终端1: 启动后端
cd backend && npm run dev

# 终端2: 启动前端
cd frontend && npm run dev
```

## 本地开发环境

### 系统要求

- **操作系统**: macOS 10.15+ / Ubuntu 18.04+ / Windows 10+
- **Node.js**: >= 16.0.0
- **npm**: >= 8.0.0
- **SQLite3**: >= 3.0.0
- **Git**: >= 2.0.0

### 后端环境搭建

```bash
# 1. 进入后端目录
cd backend

# 2. 安装依赖
npm install

# 3. 复制环境变量文件
cp .env.example .env

# 4. 编辑环境变量文件
# 使用文本编辑器打开 .env 文件，配置：
# DEEPSEEK_API_KEY=your_api_key_here
# PORT=3001
# NODE_ENV=development

# 5. 初始化数据库
npm run init-db

# 6. 启动开发服务器
npm run dev
```

### 前端环境搭建

```bash
# 1. 进入前端目录
cd frontend

# 2. 安装依赖
npm install

# 3. 复制环境变量文件（如果需要）
cp .env.example .env

# 4. 启动开发服务器
npm run dev
```

### 验证安装

```bash
# 测试后端API
curl http://localhost:3001/api/health

# 浏览器访问前端
open http://localhost:5173
```

## Docker 部署

### 单容器部署

#### 后端镜像构建

```bash
cd backend

# 构建镜像
docker build -t invoice-backend:latest .

# 运行容器
docker run -d \
  --name invoice-backend \
  -p 3001:3001 \
  -e DEEPSEEK_API_KEY=your_api_key \
  -v $(pwd)/database:/app/database \
  -v $(pwd)/uploads:/app/uploads \
  invoice-backend:latest
```

#### 前端镜像构建

```bash
cd frontend

# 构建镜像
docker build -t invoice-frontend:latest .

# 运行容器
docker run -d \
  --name invoice-frontend \
  -p 5173:80 \
  -e VITE_API_BASE_URL=http://your-backend-url:3001/api \
  invoice-frontend:latest
```

### Docker Compose 部署

#### 完整服务编排

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - PORT=3001
      - DATABASE_PATH=./database/invoice_analysis.db
      - DEEPSEEK_API_KEY=${DEEPSEEK_API_KEY}
    volumes:
      - ./backend/database:/app/database
      - ./backend/uploads:/app/uploads
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    environment:
      - VITE_API_BASE_URL=http://backend:3001/api
    depends_on:
      - backend
    restart: unless-stopped
```

#### 启动服务

```bash
# 后台启动
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

## 生产环境部署

### 服务器要求

- **CPU**: 至少 2 核心
- **内存**: 至少 4GB RAM
- **存储**: 至少 20GB 可用空间
- **网络**: 稳定的互联网连接

### 生产环境配置

#### 1. 服务器准备

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装必要软件
sudo apt install -y curl wget git htop

# 安装 Docker 和 Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### 2. 项目部署

```bash
# 创建项目目录
sudo mkdir -p /opt/invoice-system
cd /opt/invoice-system

# 克隆项目
sudo git clone https://github.com/luyao-guet/tax_summary.git .
sudo chown -R $USER:$USER .

# 配置环境变量
cp backend/.env.example backend/.env
# 编辑 backend/.env 文件，配置生产环境变量

# 创建必要的目录
sudo mkdir -p backend/database backend/uploads frontend/logs

# 设置目录权限
sudo chown -R 1001:1001 backend/database backend/uploads
```

#### 3. 生产环境变量配置

```bash
# backend/.env
NODE_ENV=production
PORT=3001
DEEPSEEK_API_KEY=your_production_api_key
DATABASE_PATH=./database/invoice_analysis.db
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=52428800  # 50MB
LOG_LEVEL=info
CORS_ORIGIN=https://yourdomain.com
```

#### 4. 启动生产服务

```bash
# 使用 Docker Compose 启动
docker-compose -f docker-compose.prod.yml up -d

# 或者直接使用 docker-compose
docker-compose up -d
```

### Nginx 配置

#### 反向代理配置

```nginx
# /etc/nginx/sites-available/invoice-system
server {
    listen 80;
    server_name yourdomain.com;

    # 静态文件缓存
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # 缓存静态资源
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API 代理
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### 启用站点

```bash
# 创建符号链接
sudo ln -s /etc/nginx/sites-available/invoice-system /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重载 Nginx
sudo systemctl reload nginx
```

## SSL 配置

### 使用 Let's Encrypt

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取 SSL 证书
sudo certbot --nginx -d yourdomain.com

# 设置自动续期
sudo crontab -e
# 添加以下行：
# 0 12 * * * /usr/bin/certbot renew --quiet
```

### 手动 SSL 配置

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;

    # SSL 配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # 其他配置...
}
```

## 监控和日志

### 应用日志

```bash
# 查看后端日志
docker-compose logs -f backend

# 查看前端日志
docker-compose logs -f frontend

# 查看所有服务日志
docker-compose logs -f
```

### 系统监控

```bash
# 安装监控工具
sudo apt install htop iotop sysstat

# 查看系统资源使用
htop

# 查看磁盘使用
df -h

# 查看网络连接
netstat -tlnp
```

### 健康检查

```bash
# API 健康检查
curl -f http://localhost:3001/api/health

# 数据库连接检查
docker-compose exec backend npm run check-db

# 磁盘空间检查
df -h | grep -E "(Filesystem|/)"

# 内存使用检查
free -h
```

## 备份策略

### 数据库备份

```bash
# 手动备份
docker-compose exec backend sqlite3 /app/database/invoice_analysis.db ".backup /app/backups/backup_$(date +%Y%m%d_%H%M%S).db"

# 自动化备份脚本
#!/bin/bash
BACKUP_DIR="/opt/invoice-system/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$DATE.db"

docker-compose exec backend sqlite3 /app/database/invoice_analysis.db ".backup $BACKUP_FILE"

# 删除7天前的备份
find $BACKUP_DIR -name "backup_*.db" -mtime +7 -delete

echo "备份完成: $BACKUP_FILE"
```

### 文件备份

```bash
# 备份上传文件
tar -czf uploads_backup_$(date +%Y%m%d).tar.gz backend/uploads/

# 备份配置文件
tar -czf config_backup_$(date +%Y%m%d).tar.gz backend/.env docker-compose.yml
```

### 定期备份任务

```bash
# 添加到 crontab
crontab -e

# 每天凌晨2点备份数据库
0 2 * * * /opt/invoice-system/scripts/backup.sh

# 每周日凌晨3点备份文件
0 3 * * 0 /opt/invoice-system/scripts/backup-files.sh
```

## 故障排除

### 常见问题

#### 1. 服务启动失败

```bash
# 检查 Docker 服务状态
sudo systemctl status docker

# 检查容器状态
docker-compose ps

# 查看详细日志
docker-compose logs backend
```

#### 2. 数据库连接失败

```bash
# 检查数据库文件权限
ls -la backend/database/

# 检查数据库文件
docker-compose exec backend sqlite3 /app/database/invoice_analysis.db ".tables"

# 重新初始化数据库
docker-compose exec backend npm run init-db
```

#### 3. API 调用失败

```bash
# 检查网络连接
curl -I http://localhost:3001/api/health

# 检查防火墙设置
sudo ufw status

# 检查端口占用
netstat -tlnp | grep :3001
```

#### 4. 前端加载失败

```bash
# 检查前端服务状态
docker-compose ps frontend

# 检查 Nginx 配置
sudo nginx -t

# 检查静态文件
ls -la frontend/dist/
```

#### 5. 内存不足

```bash
# 查看内存使用
free -h

# 查看进程内存使用
ps aux --sort=-%mem | head -10

# 增加 swap 空间
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### 日志分析

```bash
# 查看错误日志
docker-compose logs --tail=100 backend | grep -i error

# 查看访问日志
docker-compose logs frontend | grep "GET /"

# 监控错误频率
docker-compose logs backend | grep -c "ERROR"
```

### 性能优化

```bash
# 数据库优化
docker-compose exec backend sqlite3 /app/database/invoice_analysis.db "VACUUM;"

# 重启服务
docker-compose restart

# 扩展资源
docker-compose up -d --scale backend=2
```

## 升级指南

### 应用升级

```bash
# 停止服务
docker-compose down

# 拉取最新代码
git pull origin master

# 重建镜像
docker-compose build --no-cache

# 启动服务
docker-compose up -d

# 运行数据库迁移（如果有）
docker-compose exec backend npm run migrate
```

### 数据迁移

```bash
# 备份现有数据
docker-compose exec backend sqlite3 /app/database/invoice_analysis.db ".backup /tmp/backup.db"

# 停止服务
docker-compose down

# 升级数据库结构
docker-compose exec backend npm run migrate-db

# 验证数据完整性
docker-compose exec backend npm run verify-data
```

---

## 技术支持

如果遇到部署问题，请：

1. 查看 [故障排除](#故障排除) 章节
2. 检查 [GitHub Issues](https://github.com/luyao-guet/tax_summary/issues)
3. 查看详细日志并提供错误信息
4. 联系开发团队
