import React, { useState, useEffect } from 'react';
import {
  Typography,
  Card,
  Row,
  Col,
  DatePicker,
  Select,
  Space,
  Spin,
  Statistic,
  Table,
  message
} from 'antd';
import {
  DollarOutlined,
  TeamOutlined,
  FileTextOutlined,
  RiseOutlined,
  BarChartOutlined
} from '@ant-design/icons';
import { Line, Bar, Pie } from '@ant-design/charts';
import dayjs from 'dayjs';
import api from '../services/api';

const { Title, Paragraph } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

interface AnalysisData {
  totalInvoices: number;
  totalAmount: number;
  totalBuyers: number;
  totalSellers: number;
  avgAmount: number;
  maxAmount: number;
  minAmount: number;
  monthlyTrend: Array<{
    month: string;
    count: number;
    amount: number;
  }>;
  topBuyers: Array<{
    name: string;
    count: number;
    amount: number;
  }>;
  topSellers: Array<{
    name: string;
    count: number;
    amount: number;
  }>;
  categoryAnalysis: Array<{
    category: string;
    count: number;
    amount: number;
  }>;
}

const DataAnalysis: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>([
    dayjs().subtract(6, 'month').startOf('month'),
    dayjs().endOf('month')
  ]);
  const [analysisType, setAnalysisType] = useState('overview');

  // 加载分析数据
  const loadAnalysisData = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (dateRange && dateRange[0] && dateRange[1]) {
        params.startDate = dateRange[0].format('YYYY-MM-DD');
        params.endDate = dateRange[1].format('YYYY-MM-DD');
      }

      const response = await api.get('/analysis', { params });
      setAnalysisData(response.data);
    } catch (error) {
      console.error('加载分析数据失败:', error);
      message.error('加载分析数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalysisData();
  }, [dateRange]);

  // 月度趋势图配置
  const monthlyTrendConfig = {
    data: analysisData?.monthlyTrend || [],
    xField: 'month',
    yField: 'amount',
    xAxis: {
      title: {
        text: '月份',
      },
    },
    yAxis: {
      title: {
        text: '金额(元)',
      },
    },
    tooltip: {
      formatter: (datum: any) => ({
        name: '金额',
        value: `¥${datum.amount.toLocaleString()}`,
      }),
    },
  };

  // 柱状图配置
  const barConfig = {
    data: analysisData?.topBuyers || [],
    xField: 'amount',
    yField: 'name',
    seriesField: 'name',
    xAxis: {
      title: {
        text: '交易金额(元)',
      },
    },
    tooltip: {
      formatter: (datum: any) => ({
        name: datum.name,
        value: `¥${datum.amount.toLocaleString()}`,
      }),
    },
  };

  // 饼图配置
  const pieConfig = {
    data: analysisData?.categoryAnalysis || [],
    angleField: 'amount',
    colorField: 'category',
    radius: 0.8,
    label: {
      type: 'outer',
      content: '{name} {percentage}',
    },
    tooltip: {
      formatter: (datum: any) => ({
        name: datum.category,
        value: `¥${datum.amount.toLocaleString()}`,
      }),
    },
    interactions: [
      {
        type: 'element-selected',
      },
      {
        type: 'element-active',
      },
    ],
  };

  return (
    <div>
      <Title level={2}>数据分析</Title>

      {/* 筛选条件 */}
      <Card style={{ marginBottom: '24px' }}>
        <Space size="large">
          <span>时间范围:</span>
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null])}
            format="YYYY-MM-DD"
          />
          <span>分析类型:</span>
          <Select
            value={analysisType}
            onChange={setAnalysisType}
            style={{ width: 120 }}
          >
            <Option value="overview">总览</Option>
            <Option value="trend">趋势分析</Option>
            <Option value="comparison">对比分析</Option>
          </Select>
        </Space>
      </Card>

      {/* 统计概览 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Spin spinning={loading}>
              <Statistic
                title="总发票数"
                value={analysisData?.totalInvoices || 0}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Spin>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Spin spinning={loading}>
              <Statistic
                title="总金额"
                value={analysisData?.totalAmount || 0}
                precision={2}
                prefix={<DollarOutlined />}
                suffix="元"
                valueStyle={{ color: '#52c41a' }}
              />
            </Spin>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Spin spinning={loading}>
              <Statistic
                title="平均金额"
                value={analysisData?.avgAmount || 0}
                precision={2}
                prefix={<BarChartOutlined />}
                suffix="元"
                valueStyle={{ color: '#722ed1' }}
              />
            </Spin>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Spin spinning={loading}>
              <Statistic
                title="活跃企业数"
                value={(analysisData?.totalBuyers || 0) + (analysisData?.totalSellers || 0)}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#eb2f96' }}
              />
            </Spin>
          </Card>
        </Col>
      </Row>

      {/* 图表展示 */}
      <Row gutter={[16, 16]}>
        {/* 月度趋势图 */}
        <Col xs={24} lg={12}>
          <Card title="月度趋势分析" style={{ height: '400px' }}>
            <Spin spinning={loading}>
              <Line {...monthlyTrendConfig} />
            </Spin>
          </Card>
        </Col>

        {/* 采购商TOP5 */}
        <Col xs={24} lg={12}>
          <Card title="主要采购商" style={{ height: '400px' }}>
            <Spin spinning={loading}>
              <Bar {...barConfig} />
            </Spin>
          </Card>
        </Col>

        {/* 品类分析饼图 */}
        <Col xs={24} lg={12}>
          <Card title="品类销售额占比" style={{ height: '400px' }}>
            <Spin spinning={loading}>
              <Pie {...pieConfig} />
            </Spin>
          </Card>
        </Col>

        {/* 数据表格 */}
        <Col xs={24} lg={12}>
          <Card title="供应商排行榜" style={{ height: '400px' }}>
            <Table
              size="small"
              dataSource={analysisData?.topSellers || []}
              columns={[
                {
                  title: '供应商名称',
                  dataIndex: 'name',
                  key: 'name',
                  ellipsis: true,
                },
                {
                  title: '交易次数',
                  dataIndex: 'count',
                  key: 'count',
                  width: 100,
                  align: 'center',
                },
                {
                  title: '交易金额',
                  dataIndex: 'amount',
                  key: 'amount',
                  width: 120,
                  align: 'right',
                  render: (amount: number) => `¥${amount.toLocaleString()}`,
                },
              ]}
              rowKey="name"
              pagination={false}
              scroll={{ y: 250 }}
            />
          </Card>
        </Col>
      </Row>

      {/* 数据分析总结 */}
      <Card style={{ marginTop: '24px' }}>
        <Title level={4}>分析总结</Title>
        <Paragraph>
          本页面提供基于发票数据的统计分析，包括交易趋势、供应商/客户分布、品类分析等。
          如需AI智能分析，请前往 <a href="/ai">AI分析页面</a>。
        </Paragraph>
        <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
          <Col xs={24} md={8}>
            <Card size="small" hoverable style={{ textAlign: 'center' }}>
              <BarChartOutlined style={{ fontSize: '24px', color: '#1890ff', marginBottom: '8px' }} />
              <div>月度趋势分析</div>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card size="small" hoverable style={{ textAlign: 'center' }}>
              <TeamOutlined style={{ fontSize: '24px', color: '#52c41a', marginBottom: '8px' }} />
              <div>企业关系分析</div>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card size="small" hoverable style={{ textAlign: 'center' }}>
              <RiseOutlined style={{ fontSize: '24px', color: '#722ed1', marginBottom: '8px' }} />
              <div>品类销售额分析</div>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default DataAnalysis;
