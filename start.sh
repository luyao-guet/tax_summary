#!/bin/bash

# 发票分析系统快速启动脚本
# 使用方法: ./start.sh [dev|prod|stop|restart]

set -e

PROJECT_NAME="tax_summary"
COMPOSE_FILE="docker-compose.yml"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查依赖
check_dependencies() {
    log_info "检查系统依赖..."

    if ! command -v docker &> /dev/null; then
        log_error "Docker 未安装，请先安装 Docker"
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose 未安装，请先安装 Docker Compose"
        exit 1
    fi

    log_success "系统依赖检查通过"
}

# 检查配置文件
check_config() {
    log_info "检查配置文件..."

    if [ ! -f "backend/.env" ]; then
        if [ -f "backend/.env.example" ]; then
            log_warning "backend/.env 文件不存在，从 .env.example 复制"
            cp backend/.env.example backend/.env
            log_warning "请编辑 backend/.env 文件，配置 DEEPSEEK_API_KEY"
        else
            log_error "backend/.env.example 文件不存在"
            exit 1
        fi
    fi

    if [ ! -f "frontend/.env" ]; then
        if [ -f "frontend/.env.example" ]; then
            log_info "frontend/.env 文件不存在，从 .env.example 复制"
            cp frontend/.env.example frontend/.env
        fi
    fi

    log_success "配置文件检查完成"
}

# 开发环境启动
start_dev() {
    log_info "启动开发环境..."

    check_dependencies
    check_config

    # 创建必要的目录
    mkdir -p backend/database backend/uploads frontend/logs

    # 启动服务
    docker-compose -f $COMPOSE_FILE up -d

    log_success "开发环境启动完成"
    echo ""
    log_info "服务访问地址:"
    echo "  前端应用: http://localhost:5173"
    echo "  后端API:  http://localhost:3001"
    echo "  API文档:  http://localhost:3001/api/docs (如果配置了)"
    echo ""
    log_info "查看日志: docker-compose logs -f"
    log_info "停止服务: ./start.sh stop"
}

# 生产环境启动
start_prod() {
    log_info "启动生产环境..."

    check_dependencies
    check_config

    # 创建必要的目录
    mkdir -p backend/database backend/uploads frontend/logs

    # 生产环境配置检查
    if ! grep -q "NODE_ENV=production" backend/.env; then
        log_warning "建议在生产环境中设置 NODE_ENV=production"
    fi

    # 启动服务
    docker-compose -f $COMPOSE_FILE up -d

    log_success "生产环境启动完成"
    echo ""
    log_info "服务访问地址:"
    echo "  前端应用: http://localhost:80"
    echo "  后端API:  http://localhost:3001"
    echo ""
    log_info "查看日志: docker-compose logs -f"
    log_info "停止服务: ./start.sh stop"
}

# 停止服务
stop_services() {
    log_info "停止服务..."

    if [ -f "$COMPOSE_FILE" ]; then
        docker-compose -f $COMPOSE_FILE down
        log_success "服务已停止"
    else
        log_error "docker-compose.yml 文件不存在"
        exit 1
    fi
}

# 重启服务
restart_services() {
    log_info "重启服务..."
    stop_services

    # 等待几秒钟
    sleep 3

    # 重新启动
    if [ "$1" = "prod" ]; then
        start_prod
    else
        start_dev
    fi
}

# 查看状态
show_status() {
    log_info "服务状态:"

    if command -v docker-compose &> /dev/null && [ -f "$COMPOSE_FILE" ]; then
        docker-compose -f $COMPOSE_FILE ps
    else
        log_error "无法获取服务状态"
        exit 1
    fi
}

# 查看日志
show_logs() {
    log_info "查看服务日志..."

    if [ -f "$COMPOSE_FILE" ]; then
        docker-compose -f $COMPOSE_FILE logs -f
    else
        log_error "docker-compose.yml 文件不存在"
        exit 1
    fi
}

# 清理数据
cleanup() {
    log_warning "这将删除所有容器、镜像和数据卷，确定要继续吗? (y/N)"
    read -r confirm

    if [[ $confirm =~ ^[Yy]$ ]]; then
        log_info "清理 Docker 资源..."
        docker-compose -f $COMPOSE_FILE down -v --rmi all
        log_success "清理完成"
    else
        log_info "已取消清理操作"
    fi
}

# 备份数据
backup() {
    log_info "备份数据..."

    TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
    BACKUP_DIR="./backups/$TIMESTAMP"

    mkdir -p "$BACKUP_DIR"

    # 备份数据库
    if [ -d "backend/database" ]; then
        cp -r backend/database "$BACKUP_DIR/"
        log_success "数据库备份完成"
    fi

    # 备份上传文件
    if [ -d "backend/uploads" ]; then
        cp -r backend/uploads "$BACKUP_DIR/"
        log_success "上传文件备份完成"
    fi

    # 备份配置文件
    cp backend/.env "$BACKUP_DIR/" 2>/dev/null || true
    cp docker-compose.yml "$BACKUP_DIR/" 2>/dev/null || true

    # 压缩备份
    tar -czf "backup_$TIMESTAMP.tar.gz" -C "$BACKUP_DIR" .

    # 清理临时文件
    rm -rf "$BACKUP_DIR"

    log_success "备份完成: backup_$TIMESTAMP.tar.gz"
}

# 显示帮助信息
show_help() {
    echo "发票分析系统启动脚本"
    echo ""
    echo "使用方法:"
    echo "  $0 [command] [options]"
    echo ""
    echo "可用命令:"
    echo "  dev      启动开发环境"
    echo "  prod     启动生产环境"
    echo "  stop     停止所有服务"
    echo "  restart  重启服务 (默认开发环境)"
    echo "  restart prod  重启生产环境"
    echo "  status   查看服务状态"
    echo "  logs     查看服务日志"
    echo "  backup   备份数据"
    echo "  cleanup  清理所有 Docker 资源"
    echo "  help     显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 dev          # 启动开发环境"
    echo "  $0 prod         # 启动生产环境"
    echo "  $0 stop         # 停止服务"
    echo "  $0 restart prod # 重启生产环境"
    echo "  $0 logs         # 查看日志"
}

# 主函数
main() {
    case "${1:-help}" in
        dev)
            start_dev
            ;;
        prod)
            start_prod
            ;;
        stop)
            stop_services
            ;;
        restart)
            restart_services "$2"
            ;;
        status)
            show_status
            ;;
        logs)
            show_logs
            ;;
        backup)
            backup
            ;;
        cleanup)
            cleanup
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            log_error "未知命令: $1"
            echo ""
            show_help
            exit 1
            ;;
    esac
}

# 执行主函数
main "$@"
