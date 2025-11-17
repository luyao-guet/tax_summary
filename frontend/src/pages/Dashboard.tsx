import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Spin, Button, Progress, Typography, Alert } from 'antd';
import {
  FileTextOutlined,
  TeamOutlined,
  DollarOutlined,
  BarChartOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import api from '../services/api';

const { Title, Paragraph } = Typography;

interface DashboardStats {
  totalInvoices: number;
  totalAmount: number;
  totalBuyers: number;
  totalSellers: number;
  avgAmount: number;
  maxAmount: number;
  minAmount: number;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // 检查后端服务状态
  const checkBackendStatus = async () => {
    try {
      await api.get('/health');
      setBackendStatus('online');
    } catch (_error) {
      setBackendStatus('offline');
    }
  };

  // 加载统计数据
  const loadStats = async () => {
    setLoading(true);
    try {
      const response = await api.get('/invoices/stats');
      setStats(response.data);
    } catch (_error) {
      console.error('加载统计数据失败:', _error);
      // 如果API失败，使用默认数据
      setStats({
        totalInvoices: 0,
        totalAmount: 0,
        totalBuyers: 0,
        totalSellers: 0,
        avgAmount: 0,
        maxAmount: 0,
        minAmount: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkBackendStatus();
    loadStats();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#52c41a';
      case 'offline': return '#ff4d4f';
      default: return '#faad14';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return '正常';
      case 'offline': return '离线';
      default: return '检查中';
    }
  };

  return (
    <div style={{ width: '100%', position: 'relative' }}>
      <Title level={1} style={{ marginBottom: '24px' }}>发票分析系统仪表板</Title>

      {/* 系统状态提示 */}
      {backendStatus === 'offline' && (
        <Alert
          message="系统连接异常"
          description="后端服务暂时不可用，请检查服务状态或联系管理员。"
          type="warning"
          showIcon
          style={{ marginBottom: '24px' }}
        />
      )}

      {/* 核心统计指标 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Spin spinning={loading}>
              <Statistic
                title="发票总数"
                value={stats?.totalInvoices || 0}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
              {stats && stats.totalInvoices > 0 && (
                <div style={{ marginTop: '8px' }}>
                  <Progress
                    percent={100}
                    showInfo={false}
                    strokeColor="#1890ff"
                    size="small"
                  />
                </div>
              )}
            </Spin>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Spin spinning={loading}>
              <Statistic
                title="总交易金额"
                value={stats?.totalAmount || 0}
                precision={2}
                prefix={<DollarOutlined />}
                suffix="元"
                valueStyle={{ color: '#52c41a' }}
              />
            </Spin>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Spin spinning={loading}>
              <Statistic
                title="平均交易金额"
                value={stats?.avgAmount || 0}
                precision={2}
                prefix={<BarChartOutlined />}
                suffix="元"
                valueStyle={{ color: '#722ed1' }}
              />
            </Spin>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card hoverable>
            <Spin spinning={loading}>
              <Statistic
                title="活跃企业数"
                value={(stats?.totalBuyers || 0) + (stats?.totalSellers || 0)}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#eb2f96' }}
              />
            </Spin>
          </Card>
        </Col>
      </Row>

      {/* 快速操作区 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} md={12}>
          <Card title="数据管理" hoverable>
            <Paragraph>
              管理系统中的发票数据，支持批量导入、查看和管理。
            </Paragraph>
            <Link to="/invoices">
              <Button type="primary" icon={<FileTextOutlined />}>
                进入发票管理
              </Button>
            </Link>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title="数据分析" hoverable>
            <Paragraph>
              查看详细的数据统计图表和趋势分析。
            </Paragraph>
            <Link to="/analysis">
              <Button type="primary" icon={<BarChartOutlined />}>
                进入数据分析
              </Button>
            </Link>
          </Card>
        </Col>
      </Row>

      {/* 系统状态 */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="系统状态" hoverable>
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>🎯 后端服务状态</span>
                <span style={{ color: getStatusColor(backendStatus) }}>
                  {getStatusText(backendStatus)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>💾 数据库状态</span>
                <span style={{ color: getStatusColor('online') }}>正常</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>🤖 AI服务状态</span>
                <span style={{ color: getStatusColor('offline') }}>未集成</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>📊 前端界面状态</span>
                <span style={{ color: getStatusColor('online') }}>正常</span>
              </div>
            </div>
            <Paragraph type="secondary" style={{ fontSize: '12px', marginTop: '16px' }}>
              最后更新时间: {new Date().toLocaleString()}
            </Paragraph>
          </Card>
        </Col>
      </Row>

      {/* 快速开始指南 */}
      {(stats?.totalInvoices || 0) === 0 && (
        <Card style={{ marginTop: '24px' }} hoverable>
          <Title level={3}>🚀 快速开始</Title>
          <Paragraph>
            欢迎使用发票分析系统！要开始使用，请按照以下步骤操作：
          </Paragraph>
          <ol>
            <li>点击上方"进入发票管理"按钮</li>
            <li>上传您的Excel格式发票数据文件</li>
            <li>系统将自动解析并导入发票信息</li>
            <li>查看数据分析页面获取详细统计报告</li>
            <li>在报告生成页面创建PDF分析报告</li>
          </ol>
          <Alert
            message="数据格式说明"
            description="系统支持标准的Excel格式发票数据，包含发票基本信息、交易双方信息和商品明细。请确保文件格式正确。"
            type="info"
            showIcon
            style={{ marginTop: '16px' }}
          />
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
