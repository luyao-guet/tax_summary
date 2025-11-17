import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Button,
  DatePicker,
  Input,
  Switch,
  Select,
  Space,
  message,
  Typography,
  Divider,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Alert
} from 'antd';
import {
  FilePdfOutlined,
  EyeOutlined,
  DownloadOutlined,
  SettingOutlined,
  BarChartOutlined,
  TeamOutlined,
  DollarOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { reportApi } from '../services/api';
import type { ReportTemplate, ReportData } from '../types/report';

const { Title, Paragraph } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

interface ReportFormValues {
  template: string;
  dateRange: [dayjs.Dayjs, dayjs.Dayjs];
  companyName: string;
  includeAiAnalysis: boolean;
}

interface TopPartnerData {
  name: string;
  amount: number;
  count: number;
}

interface TrendData {
  month: string;
  amount: number;
  count: number;
}

const ReportGeneration: React.FC = () => {
  const [form] = Form.useForm<ReportFormValues>();
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [previewData, setPreviewData] = useState<ReportData | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // 获取报告模板列表
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoading(true);
        const response = await reportApi.getTemplates();
        setTemplates(response.data);
      } catch (error) {
        console.error('获取报告模板失败:', error);
        message.error('获取报告模板失败');
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, []);

  // 生成报告预览
  const handlePreview = async (values: ReportFormValues) => {
    try {
      setLoading(true);
      const params = {
        startDate: values.dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: values.dateRange?.[1]?.format('YYYY-MM-DD'),
        companyName: values.companyName,
        includeAiAnalysis: values.includeAiAnalysis
      };

      const response = await reportApi.getPreview(params);
      setPreviewData(response.data);
      setShowPreview(true);
      message.success('报告预览生成成功');
    } catch (error) {
      console.error('生成报告预览失败:', error);
      message.error('生成报告预览失败');
    } finally {
      setLoading(false);
    }
  };

  // 下载PDF报告
  const handleDownload = async (values: ReportFormValues) => {
    try {
      setGenerating(true);
      const data = {
        startDate: values.dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: values.dateRange?.[1]?.format('YYYY-MM-DD'),
        companyName: values.companyName,
        includeAiAnalysis: values.includeAiAnalysis,
        reportType: 'pdf' as const
      };

      const response = await reportApi.generatePdf(data);

      // 创建下载链接
      const blob = new Blob([response as unknown as Blob], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${values.companyName || '发票分析报告'}_${dayjs().format('YYYY-MM-DD')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      message.success('PDF报告下载成功');
    } catch (error) {
      console.error('下载PDF报告失败:', error);
      message.error('下载PDF报告失败');
    } finally {
      setGenerating(false);
    }
  };

  // 格式化货币
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY'
    }).format(amount);
  };

  // 格式化数字
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('zh-CN').format(num);
  };

  // 购买方表格列配置
  const buyerColumns = [
    {
      title: '企业名称',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: '交易金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => formatCurrency(amount),
      sorter: (a: TopPartnerData, b: TopPartnerData) => a.amount - b.amount,
    },
    {
      title: '发票数量',
      dataIndex: 'count',
      key: 'count',
      render: (count: number) => formatNumber(count),
      sorter: (a: TopPartnerData, b: TopPartnerData) => a.count - b.count,
    },
  ];

  // 销售方表格列配置
  const sellerColumns = [
    {
      title: '企业名称',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: '交易金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => formatCurrency(amount),
      sorter: (a: TopPartnerData, b: TopPartnerData) => a.amount - b.amount,
    },
    {
      title: '发票数量',
      dataIndex: 'count',
      key: 'count',
      render: (count: number) => formatNumber(count),
      sorter: (a: TopPartnerData, b: TopPartnerData) => a.count - b.count,
    },
  ];

  // 月度趋势表格列配置
  const trendColumns = [
    {
      title: '月份',
      dataIndex: 'month',
      key: 'month',
    },
    {
      title: '交易金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => formatCurrency(amount),
      sorter: (a: TrendData, b: TrendData) => a.amount - b.amount,
    },
    {
      title: '发票数量',
      dataIndex: 'count',
      key: 'count',
      render: (count: number) => formatNumber(count),
      sorter: (a: TrendData, b: TrendData) => a.count - b.count,
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>
        <FileTextOutlined style={{ marginRight: '8px' }} />
        报告生成
      </Title>
      <Paragraph style={{ marginBottom: '24px' }}>
        配置报告参数，生成专业的发票数据分析报告，支持PDF导出和在线预览。
      </Paragraph>

      <Row gutter={24}>
        <Col span={8}>
          <Card
            title={
              <Space>
                <SettingOutlined />
                报告配置
              </Space>
            }
            loading={loading}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handlePreview}
              initialValues={{
                template: 'comprehensive',
                includeAiAnalysis: false,
              }}
            >
              <Form.Item
                name="template"
                label="报告模板"
                rules={[{ required: true, message: '请选择报告模板' }]}
              >
                <Select placeholder="选择报告模板">
                  {templates.map(template => (
                    <Option key={template.id} value={template.id}>
                      {template.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="dateRange"
                label="分析时间范围"
                rules={[{ required: true, message: '请选择时间范围' }]}
              >
                <RangePicker
                  style={{ width: '100%' }}
                  placeholder={['开始日期', '结束日期']}
                />
              </Form.Item>

              <Form.Item
                name="companyName"
                label="企业名称（可选）"
                rules={[
                  { max: 100, message: '企业名称不能超过100个字符' }
                ]}
              >
                <Input placeholder="输入企业名称进行专项分析" />
              </Form.Item>

              <Form.Item
                name="includeAiAnalysis"
                label="包含AI智能分析"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<EyeOutlined />}
                    loading={loading}
                    block
                  >
                    生成预览
                  </Button>
                  <Button
                    type="default"
                    icon={<DownloadOutlined />}
                    loading={generating}
                    onClick={() => form.validateFields().then(handleDownload)}
                    block
                  >
                    下载PDF
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col span={16}>
          {showPreview && previewData ? (
            <Card
              title={
                <Space>
                  <BarChartOutlined />
                  报告预览
                </Space>
              }
              extra={
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  loading={generating}
                  onClick={() => form.validateFields().then(handleDownload)}
                >
                  下载PDF
                </Button>
              }
            >
              {/* 报告标题和基本信息 */}
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <Title level={3} style={{ marginBottom: '8px' }}>
                  {previewData.title || '发票分析报告'}
                </Title>
                <Paragraph type="secondary">
                  生成日期：{previewData.reportDate || '暂无'} | 报告编码：{previewData.reportCode || '暂无'}
                </Paragraph>
              </div>

              {/* 报告基本信息卡片 */}
              <Card style={{ marginBottom: '24px' }}>
                <Row gutter={16}>
                  <Col span={12}>
                    <div><strong>企业名称：</strong>{previewData.companyName || '***有限公司'}</div>
                  </Col>
                  <Col span={12}>
                    <div><strong>查询机构：</strong>{previewData.queryAgency || '***有限公司'}</div>
                  </Col>
                  <Col span={12}>
                    <div><strong>分析期间：</strong>{previewData.period?.startDate || '暂无'} 至 {previewData.period?.endDate || '暂无'}</div>
                  </Col>
                  <Col span={12}>
                    <div><strong>报告时间：</strong>{previewData.reportDate || '暂无'}</div>
                  </Col>
                </Row>
              </Card>

              {/* 1. 经营稳定性分析 */}
              <Card style={{ marginBottom: '24px' }}>
                <Title level={4} style={{ color: '#1890ff', marginBottom: '16px' }}>
                  1. 经营稳定性分析
                </Title>

                {/* 1.1 企业基本信息 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.1 企业基本信息</Title>
                  {previewData.companyBasicInfo ? (
                    <Card size="small" style={{ background: '#f9f9ff' }}>
                      <Row gutter={16}>
                        <Col span={12}>
                          <div style={{ marginBottom: '8px' }}><strong>统一社会信用代码：</strong>{previewData.companyBasicInfo.creditCode || '暂无数据'}</div>
                          <div style={{ marginBottom: '8px' }}><strong>纳税信用等级：</strong>{previewData.companyBasicInfo.taxCreditLevel || '暂无数据'}</div>
                          <div style={{ marginBottom: '8px' }}><strong>企业类型：</strong>{previewData.companyBasicInfo.companyType || '暂无数据'}</div>
                          <div style={{ marginBottom: '8px' }}><strong>法定代表人：</strong>{previewData.companyBasicInfo.legalPerson || '暂无数据'}</div>
                        </Col>
                  <Col span={12}>
                          <div style={{ marginBottom: '8px' }}><strong>经营状态：</strong>{previewData.companyBasicInfo.businessStatus || '暂无数据'}</div>
                          <div style={{ marginBottom: '8px' }}><strong>注册资本：</strong>{previewData.companyBasicInfo.registeredCapital || '暂无数据'}</div>
                          <div style={{ marginBottom: '8px' }}><strong>注册地址：</strong>{previewData.companyBasicInfo.registeredAddress || '暂无数据'}</div>
                          <div style={{ marginBottom: '8px' }}><strong>成立日期：</strong>{previewData.companyBasicInfo.establishmentDate || '暂无数据'}</div>
                        </Col>
                      </Row>
                      <div style={{ marginTop: '12px' }}>
                        <strong>经营范围：</strong>
                        <div style={{ marginTop: '4px', lineHeight: '1.6', fontSize: '13px' }}>
                          {previewData.companyBasicInfo.businessScope || '暂无数据'}
                        </div>
                      </div>
                    </Card>
                  ) : (
                    <Alert message="企业基本信息暂未获取，请检查数据源或稍后重试" type="warning" />
                  )}
                </div>

                {/* 1.2 票面银行信息 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.2 票面银行信息</Title>
                  <Table
                    dataSource={previewData.bankInfo}
                    columns={[
                      { title: '开票时间', dataIndex: 'period', key: 'period' },
                      { title: '开户行', dataIndex: 'bankName', key: 'bankName' },
                      { title: '银行账号', dataIndex: 'accountNumber', key: 'accountNumber' },
                      { title: '开票总金额（元）', dataIndex: 'totalAmount', key: 'totalAmount', render: formatCurrency },
                      { title: '总份数', dataIndex: 'totalCount', key: 'totalCount' },
                      { title: '金额占比', dataIndex: 'amountPercentage', key: 'amountPercentage' }
                    ]}
                    pagination={false}
                    size="small"
                    rowKey="period"
                  />
                </div>

                {/* 1.3 所属区域及行业 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.3 所属区域及行业</Title>
                  {previewData.regionIndustryInfo ? (
                    <Row gutter={16}>
                      <Col span={6}><div><strong>所属省份：</strong>{previewData.regionIndustryInfo.province || '暂无数据'}</div></Col>
                      <Col span={6}><div><strong>所属市区：</strong>{previewData.regionIndustryInfo.city || '--'}</div></Col>
                      <Col span={6}><div><strong>行业门类：</strong>{previewData.regionIndustryInfo.industryCategory || '制造业'}</div></Col>
                      <Col span={6}><div><strong>行业明细：</strong>{previewData.regionIndustryInfo.industryDetail || '金属制品制造业'}</div></Col>
                    </Row>
                  ) : (
                    <Alert message="区域行业信息暂未获取" type="warning" />
                  )}
                </div>

                {/* 1.4 主要经营指标 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.4 主要经营指标</Title>
                  {previewData.businessMetrics ? (
                    <Row gutter={16}>
                      <Col span={6}>
                        <Statistic title="销售收入-开票金额（元）" value={previewData.businessMetrics.salesRevenue || 0} formatter={(value) => formatCurrency(Number(value))} />
                      </Col>
                      <Col span={6}>
                        <Statistic title="销售收入-税额（元）" value={previewData.businessMetrics.salesTax || 0} formatter={(value) => formatCurrency(Number(value))} />
                      </Col>
                      <Col span={6}>
                        <Statistic title="采购支出-开票金额（元）" value={previewData.businessMetrics.purchaseExpense || 0} formatter={(value) => formatCurrency(Number(value))} />
                      </Col>
                      <Col span={6}>
                        <Statistic title="采购支出-税额（元）" value={previewData.businessMetrics.purchaseTax || 0} formatter={(value) => formatCurrency(Number(value))} />
                      </Col>
                      <Col span={6}>
                        <Statistic title="供应商数量（个）" value={previewData.businessMetrics.supplierCount || 0} />
                      </Col>
                      <Col span={6}>
                        <Statistic title="客户数量（个）" value={previewData.businessMetrics.customerCount || 0} />
                      </Col>
                    </Row>
                  ) : (
                    <Alert message="经营指标数据暂未获取" type="warning" />
                  )}
                </div>

                {/* 1.5 主营商品分析 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.5 主营商品分析</Title>
                  {previewData.productAnalysis ? (
                    <>
                      <Paragraph>采集时间区间：{previewData.productAnalysis.collectionPeriod || '暂无数据'}</Paragraph>
                      <Paragraph>
                        发票份数（含商品明细）：{previewData.productAnalysis.totalInvoices || 0}份，总金额：{formatCurrency(previewData.productAnalysis.totalAmount || 0)}，占全部金额比例{previewData.productAnalysis.amountPercentage || '0%'}。
                      </Paragraph>
                      <Paragraph>该公司累计销售商品类别数量为：{previewData.productAnalysis.productCategories || 0}。</Paragraph>
                    </>
                  ) : (
                    <Alert message="商品分析数据暂未获取" type="warning" />
                  )}
                </div>

                {/* 1.6 前十大主营商品 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.6 前十大主营商品</Title>
                    <Table
                    dataSource={previewData.topProducts}
                    columns={[
                      { title: '商品名称', dataIndex: 'name', key: 'name', ellipsis: true },
                      { title: '销售额（元）', dataIndex: 'sales', key: 'sales', render: formatCurrency },
                      { title: '占销售总额百分比', dataIndex: 'salesPercentage', key: 'salesPercentage' },
                      { title: '份数', dataIndex: 'invoiceCount', key: 'invoiceCount' },
                      { title: '主要客户', dataIndex: 'mainCustomer', key: 'mainCustomer', ellipsis: true },
                      { title: '主要客户采购此商品金额（元）', dataIndex: 'customerPurchaseAmount', key: 'customerPurchaseAmount', render: formatCurrency }
                    ]}
                      pagination={false}
                      size="small"
                      scroll={{ y: 200 }}
                      rowKey="name"
                    />
                </div>

                {/* 1.7 销项发票数据统计 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.7 销项发票数据统计</Title>
                  <Table
                    dataSource={previewData.salesInvoiceStats}
                    columns={[
                      { title: '日期', dataIndex: 'date', key: 'date' },
                      { title: '正常发票金额（元）', dataIndex: 'normalAmount', key: 'normalAmount', render: formatCurrency },
                      { title: '正常发票份数', dataIndex: 'normalCount', key: 'normalCount' },
                      { title: '作废发票金额（元）', dataIndex: 'voidAmount', key: 'voidAmount', render: formatCurrency },
                      { title: '作废发票份数', dataIndex: 'voidCount', key: 'voidCount' },
                      { title: '冲红发票金额（元）', dataIndex: 'redAmount', key: 'redAmount', render: formatCurrency },
                      { title: '冲红发票份数', dataIndex: 'redCount', key: 'redCount' },
                      { title: '专用发票金额（元）', dataIndex: 'specialAmount', key: 'specialAmount', render: formatCurrency },
                      { title: '专用发票份数', dataIndex: 'specialCount', key: 'specialCount' },
                      { title: '普通发票金额（元）', dataIndex: 'ordinaryAmount', key: 'ordinaryAmount', render: formatCurrency },
                      { title: '普通发票份数', dataIndex: 'ordinaryCount', key: 'ordinaryCount' }
                    ]}
                    pagination={false}
                    size="small"
                    scroll={{ x: 1200 }}
                    rowKey="date"
                  />
                </div>

                {/* 1.8 销项发票税率统计 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.8 销项发票税率统计</Title>
                  <Table
                    dataSource={previewData.salesTaxRateStats}
                    columns={[
                      { title: '日期', dataIndex: 'date', key: 'date' },
                      { title: '0%税率', dataIndex: 'rate0', key: 'rate0' },
                      { title: '3%税率', dataIndex: 'rate3', key: 'rate3' },
                      { title: '5%税率', dataIndex: 'rate5', key: 'rate5' },
                      { title: '6%税率', dataIndex: 'rate6', key: 'rate6' },
                      { title: '9%税率', dataIndex: 'rate9', key: 'rate9' },
                      { title: '10%税率', dataIndex: 'rate10', key: 'rate10' },
                      { title: '11%税率', dataIndex: 'rate11', key: 'rate11' },
                      { title: '13%税率', dataIndex: 'rate13', key: 'rate13' },
                      { title: '16%税率', dataIndex: 'rate16', key: 'rate16' },
                      { title: '17%税率', dataIndex: 'rate17', key: 'rate17' },
                      { title: '其他税率', dataIndex: 'otherRate', key: 'otherRate' }
                    ]}
                    pagination={false}
                    size="small"
                    scroll={{ x: 1000 }}
                    rowKey="date"
                  />
                </div>

                {/* 采购相关分析 - 由于内容较多，这里只展示关键部分 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.9-1.13 采购商品分析</Title>
                  <Alert message="采购分析数据包含商品分析、发票统计、税率统计等详细内容，请下载PDF查看完整报告" type="info" />
                </div>

                {/* 供应商分析 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.14 供应商汇总分析</Title>
                  {previewData.supplierSummary ? (
                    <>
                      <Paragraph>采集时间区间：{previewData.supplierSummary.collectionPeriod || '暂无数据'}</Paragraph>
                      <Paragraph>
                        该公司近一年累计供应商{previewData.supplierSummary.totalPartners || 0}家，总交易金额为{formatCurrency(previewData.supplierSummary.totalAmount || 0)}，平均交易金额为{formatCurrency(previewData.supplierSummary.averageAmount || 0)}；
                        关联企业数量占比{previewData.supplierSummary.relatedPercentage || '0%'}，交易金额占比{previewData.supplierSummary.amountPercentage || '0%'}；
                      </Paragraph>
                      <Paragraph>前三大供应商集中度：{previewData.supplierSummary.top3Concentration || '0'}，集中度为{previewData.supplierSummary.concentrationLevel || '--'}。</Paragraph>
                    </>
                  ) : (
                    <Alert message="供应商分析数据暂未获取" type="warning" />
                  )}
                </div>

                {/* 客户分析 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>1.17 客户汇总分析</Title>
                  {previewData.customerSummary ? (
                    <>
                      <Paragraph>采集时间区间：{previewData.customerSummary.collectionPeriod || '暂无数据'}</Paragraph>
                      <Paragraph>
                        该公司近一年累计客户{previewData.customerSummary.totalPartners || 0}家，总交易金额为{formatCurrency(previewData.customerSummary.totalAmount || 0)}，平均交易金额为{formatCurrency(previewData.customerSummary.averageAmount || 0)}；
                        关联企业占比{previewData.customerSummary.relatedPercentage || '0%'}，交易金额占比{previewData.customerSummary.amountPercentage || '0%'}；
                      </Paragraph>
                      <Paragraph>前三大客户集中度：{previewData.customerSummary.top3Concentration || '0'}，集中度为{previewData.customerSummary.concentrationLevel || '--'}。</Paragraph>
                    </>
                  ) : (
                    <Alert message="客户分析数据暂未获取" type="warning" />
                  )}
                </div>
              </Card>

              {/* 2. 企业信息 */}
              <Card style={{ marginBottom: '24px' }}>
                <Title level={4} style={{ color: '#1890ff', marginBottom: '16px' }}>
                  2. 企业信息
                </Title>

                {/* 2.1 企业股东信息 */}
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>2.1 企业股东信息</Title>
                  {previewData.shareholders && previewData.shareholders.length > 0 ? (
                    <Table
                      dataSource={previewData.shareholders}
                      columns={[
                        { title: '股东名称', dataIndex: 'name', key: 'name' },
                        { title: '股东类型', dataIndex: 'type', key: 'type' },
                        { title: '出资比例', dataIndex: 'contributionRatio', key: 'contributionRatio' },
                        { title: '认缴出资额（万）/币种', dataIndex: 'contributionAmount', key: 'contributionAmount' }
                      ]}
                      pagination={false}
                      size="small"
                      rowKey="name"
                    />
                  ) : (
                    <Alert message="暂无股东信息" type="info" />
                  )}
              </div>

                {/* 2.2 企业对外投资信息 */}
              <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '12px' }}>2.2 企业对外投资信息</Title>
                  {previewData.investments && previewData.investments.length > 0 ? (
                <Table
                      dataSource={previewData.investments}
                      columns={[
                        { title: '投资企业名称', dataIndex: 'companyName', key: 'companyName' },
                        { title: '统一社会信用代码', dataIndex: 'creditCode', key: 'creditCode' },
                        { title: '注册资本/币种', dataIndex: 'registeredCapital', key: 'registeredCapital' },
                        { title: '投资比例', dataIndex: 'investmentRatio', key: 'investmentRatio' },
                        { title: '企业状态', dataIndex: 'status', key: 'status' },
                        { title: '企业类型', dataIndex: 'type', key: 'type' },
                        { title: '认缴出资额（万）/币种', dataIndex: 'contributionAmount', key: 'contributionAmount' }
                      ]}
                  pagination={false}
                  size="small"
                      rowKey="companyName"
                />
                  ) : (
                    <Alert message="暂无投资信息" type="info" />
                  )}
              </div>

                {/* 其他企业信息 */}
                <Alert message="更多企业信息包括高管信息、历史变更、对外股东和高管信息，请下载PDF查看完整报告" type="info" />
              </Card>

              {/* AI分析 */}
              {previewData.aiAnalysis && (
                <Card style={{ marginBottom: '24px' }}>
                  <Title level={4} style={{ color: '#1890ff', marginBottom: '16px' }}>
                      🤖 AI 智能分析
                    </Title>
                    <Alert
                      message={
                        <Space>
                          <span>行业分类：{previewData.aiAnalysis.industry}</span>
                          <Tag color={
                            previewData.aiAnalysis.riskLevel === '低' ? 'green' :
                            previewData.aiAnalysis.riskLevel === '中' ? 'orange' : 'red'
                          }>
                            风险等级：{previewData.aiAnalysis.riskLevel}
                          </Tag>
                        </Space>
                      }
                      description={
                        <div>
                          <div style={{ marginBottom: '8px', fontWeight: 'bold' }}>
                            📋 分析建议：
                          </div>
                          <ul style={{ margin: 0, paddingLeft: '20px' }}>
                            {previewData.aiAnalysis.recommendations.map((rec, index) => (
                              <li key={index}>{rec}</li>
                            ))}
                          </ul>
                        </div>
                      }
                      type="info"
                      showIcon
                    />
                </Card>
              )}
            </Card>
          ) : (
            <Card style={{ height: '600px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center', color: '#999' }}>
                <FilePdfOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                <div>请先配置报告参数并点击"生成预览"</div>
              </div>
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default ReportGeneration;
