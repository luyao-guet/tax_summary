import React, { useState, useEffect } from 'react';
import {
  Typography,
  Card,
  Row,
  Col,
  Input,
  Button,
  Select,
  Spin,
  Alert,
  message,
  Tag,
  Progress,
  Tabs,
  Form,
  List
} from 'antd';
import {
  RobotOutlined,
  BarChartOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  QuestionCircleOutlined,
  ApiOutlined
} from '@ant-design/icons';
import api from '../services/api';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { TextArea } = Input;

interface AIServiceStatus {
  service: string;
  available: boolean;
  status: 'online' | 'offline';
  checkedAt: string;
}

interface IndustryAnalysis {
  companyName: string;
  industry: string;
  analyzedAt: string;
}

interface RiskAnalysis {
  supplierName: string;
  riskLevel: '低风险' | '中风险' | '高风险';
  riskScore: number;
  analysis: string;
  suggestions: string[];
  analyzedAt: string;
}

interface BusinessAnalysis {
  companyName: string;
  companyType: string;
  status: '健康' | '一般' | '需关注' | '高风险';
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  analyzedAt: string;
}

const AIAnalysis: React.FC = () => {
  const [serviceStatus, setServiceStatus] = useState<AIServiceStatus | null>(null);
  const [loading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  // 行业分析
  const [industryResult, setIndustryResult] = useState<IndustryAnalysis | null>(null);

  // 风险分析
  const [riskResult, setRiskResult] = useState<RiskAnalysis | null>(null);

  // 经营分析
  const [businessResult, setBusinessResult] = useState<BusinessAnalysis | null>(null);

  // 自定义问题
  const [customResult, setCustomResult] = useState<{
    question: string;
    answer: string;
    analyzedAt: string;
  } | null>(null);

  // 检查AI服务状态
  const checkServiceStatus = async () => {
    try {
      const response = await api.get('/ai/status');
      setServiceStatus(response.data);
    } catch (error) {
      console.error('检查AI服务状态失败:', error);
      setServiceStatus({
        service: 'DeepSeek AI',
        available: false,
        status: 'offline',
        checkedAt: new Date().toISOString()
      });
    }
  };

  useEffect(() => {
    checkServiceStatus();
  }, []);

  // 企业行业分析
  const handleIndustryAnalysis = async (values: { companyName: string; businessScope?: string }) => {
    if (!serviceStatus?.available) {
      message.warning('AI服务当前不可用，请检查API配置');
      return;
    }

    setAnalyzing(true);
    try {
      const response = await api.post('/ai/industry', values);
      setIndustryResult(response.data);
      message.success('行业分析完成');
    } catch (error: any) {
      message.error(error.response?.data?.message || '分析失败');
    } finally {
      setAnalyzing(false);
    }
  };

  // 供应商风险分析
  const handleRiskAnalysis = async (supplierName: string) => {
    if (!serviceStatus?.available) {
      message.warning('AI服务当前不可用，请检查API配置');
      return;
    }

    setAnalyzing(true);
    try {
      const response = await api.get(`/ai/supplier-risk/${encodeURIComponent(supplierName)}`);
      setRiskResult(response.data);
      message.success('风险分析完成');
    } catch (error: any) {
      message.error(error.response?.data?.message || '分析失败');
    } finally {
      setAnalyzing(false);
    }
  };

  // 企业经营分析
  const handleBusinessAnalysis = async (values: { companyName: string; companyType: string }) => {
    if (!serviceStatus?.available) {
      message.warning('AI服务当前不可用，请检查API配置');
      return;
    }

    setAnalyzing(true);
    try {
      const response = await api.get(`/ai/business-status/${values.companyType}/${encodeURIComponent(values.companyName)}`);
      setBusinessResult(response.data);
      message.success('经营分析完成');
    } catch (error: any) {
      message.error(error.response?.data?.message || '分析失败');
    } finally {
      setAnalyzing(false);
    }
  };

  // 自定义问题分析
  const handleCustomAnalysis = async (values: { question: string; context: string }) => {
    if (!serviceStatus?.available) {
      message.warning('AI服务当前不可用，请检查API配置');
      return;
    }

    setAnalyzing(true);
    try {
      const response = await api.post('/ai/custom-question', {
        question: values.question,
        contextData: values.context
      });
      setCustomResult(response.data);
      message.success('问题分析完成');
    } catch (error: any) {
      message.error(error.response?.data?.message || '分析失败');
    } finally {
      setAnalyzing(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case '低风险': return 'green';
      case '中风险': return 'orange';
      case '高风险': return 'red';
      default: return 'blue';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case '健康': return 'green';
      case '一般': return 'blue';
      case '需关注': return 'orange';
      case '高风险': return 'red';
      default: return 'blue';
    }
  };

  return (
    <div>
      <Title level={2}>
        <RobotOutlined style={{ marginRight: '8px' }} />
        AI智能分析
      </Title>

      {/* AI服务状态 */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col>
            <ApiOutlined style={{ fontSize: '24px', color: serviceStatus?.available ? '#52c41a' : '#ff4d4f' }} />
          </Col>
          <Col>
            <div>
              <Text strong>DeepSeek AI 服务状态</Text>
              <br />
              <Tag color={serviceStatus?.available ? 'green' : 'red'}>
                {serviceStatus?.status === 'online' ? '在线' : '离线'}
              </Tag>
              {serviceStatus && (
                <Text type="secondary" style={{ fontSize: '12px', marginLeft: '8px' }}>
                  最后检查: {new Date(serviceStatus.checkedAt).toLocaleString()}
                </Text>
              )}
            </div>
          </Col>
          <Col>
            <Button onClick={checkServiceStatus} loading={loading}>
              重新检查
            </Button>
          </Col>
        </Row>

        {!serviceStatus?.available && (
          <Alert
            message="AI服务配置说明"
            description={
              <div>
                <p>要使用AI分析功能，请按以下步骤配置：</p>
                <ol>
                  <li>
                    在后端目录创建 <code>.env</code> 文件：<br />
                    <code>DEEPSEEK_API_KEY=sk-5b4b2bc1145c46f19f26f0fd90fb1771</code>
                  </li>
                  <li>重启后端服务：<code>npm run dev</code></li>
                  <li>点击上方"重新检查"按钮验证配置</li>
                  <li>API密钥已预配置，可直接使用</li>
                </ol>
                <p><strong>注意：</strong>当前已配置有效的API密钥，AI服务应该可以正常使用。</p>
              </div>
            }
            type="info"
            showIcon
            style={{ marginTop: '16px' }}
          />
        )}
      </Card>

      {/* 分析功能Tabs */}
      <Tabs defaultActiveKey="industry" type="card">
        {/* 企业行业分析 */}
        <TabPane
          tab={
            <span>
              <BarChartOutlined />
              企业行业分析
            </span>
          }
          key="industry"
        >
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={12}>
              <Card title="分析配置" bordered={false}>
                <Form onFinish={handleIndustryAnalysis} layout="vertical">
                  <Form.Item
                    label="企业名称"
                    name="companyName"
                    rules={[{ required: true, message: '请输入企业名称' }]}
                  >
                    <Input placeholder="请输入企业名称" />
                  </Form.Item>

                  <Form.Item label="经营范围" name="businessScope">
                    <TextArea
                      placeholder="可选：输入企业的经营范围描述"
                      rows={3}
                    />
                  </Form.Item>

                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={analyzing}
                      disabled={!serviceStatus?.available}
                      block
                    >
                      开始分析
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card title="分析结果" bordered={false}>
                {analyzing ? (
                  <div style={{ textAlign: 'center', padding: '50px' }}>
                    <Spin size="large" />
                    <div style={{ marginTop: '16px' }}>
                      <Text>AI正在分析中...</Text>
                    </div>
                  </div>
                ) : industryResult ? (
                  <div>
                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>企业名称：</Text>
                      <Text>{industryResult.companyName}</Text>
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>判定行业：</Text>
                      <Tag color="blue" style={{ fontSize: '14px', padding: '4px 8px' }}>
                        {industryResult.industry}
                      </Tag>
                    </div>
                    <div>
                      <Text type="secondary">
                        分析时间: {new Date(industryResult.analyzedAt).toLocaleString()}
                      </Text>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
                    <QuestionCircleOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <div>请在左侧输入企业信息开始分析</div>
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </TabPane>

        {/* 供应商风险分析 */}
        <TabPane
          tab={
            <span>
              <WarningOutlined />
              供应商风险分析
            </span>
          }
          key="risk"
        >
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={12}>
              <Card title="分析配置" bordered={false}>
                <Form onFinish={(values) => handleRiskAnalysis(values.supplierName)} layout="vertical">
                  <Form.Item
                    label="供应商名称"
                    name="supplierName"
                    rules={[{ required: true, message: '请输入供应商名称' }]}
                  >
                    <Input placeholder="请输入供应商名称" />
                  </Form.Item>

                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={analyzing}
                      disabled={!serviceStatus?.available}
                      block
                    >
                      开始分析
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card title="风险分析结果" bordered={false}>
                {analyzing ? (
                  <div style={{ textAlign: 'center', padding: '50px' }}>
                    <Spin size="large" />
                    <div style={{ marginTop: '16px' }}>
                      <Text>AI正在分析中...</Text>
                    </div>
                  </div>
                ) : riskResult ? (
                  <div>
                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>供应商：</Text>
                      <Text>{riskResult.supplierName}</Text>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>风险等级：</Text>
                      <Tag color={getRiskColor(riskResult.riskLevel)} style={{ fontSize: '14px' }}>
                        {riskResult.riskLevel}
                      </Tag>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>风险评分：</Text>
                      <Progress
                        percent={riskResult.riskScore}
                        status={riskResult.riskScore > 70 ? 'exception' : riskResult.riskScore > 40 ? 'normal' : 'success'}
                        strokeColor={
                          riskResult.riskScore > 70 ? '#ff4d4f' :
                          riskResult.riskScore > 40 ? '#faad14' : '#52c41a'
                        }
                      />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>分析说明：</Text>
                      <Paragraph style={{ marginTop: '8px' }}>
                        {riskResult.analysis}
                      </Paragraph>
                    </div>

                    {riskResult.suggestions && riskResult.suggestions.length > 0 && (
                      <div>
                        <Text strong>改进建议：</Text>
                        <List
                          size="small"
                          dataSource={riskResult.suggestions}
                          renderItem={(item) => (
                            <List.Item>
                              <Text>• {item}</Text>
                            </List.Item>
                          )}
                          style={{ marginTop: '8px' }}
                        />
                      </div>
                    )}

                    <div style={{ marginTop: '16px' }}>
                      <Text type="secondary">
                        分析时间: {new Date(riskResult.analyzedAt).toLocaleString()}
                      </Text>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
                    <WarningOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <div>请在左侧输入供应商名称开始风险分析</div>
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </TabPane>

        {/* 企业经营分析 */}
        <TabPane
          tab={
            <span>
              <CheckCircleOutlined />
              企业经营分析
            </span>
          }
          key="business"
        >
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={12}>
              <Card title="分析配置" bordered={false}>
                <Form onFinish={handleBusinessAnalysis} layout="vertical">
                  <Form.Item
                    label="企业名称"
                    name="companyName"
                    rules={[{ required: true, message: '请输入企业名称' }]}
                  >
                    <Input placeholder="请输入企业名称" />
                  </Form.Item>

                  <Form.Item
                    label="企业类型"
                    name="companyType"
                    rules={[{ required: true, message: '请选择企业类型' }]}
                  >
                    <Select placeholder="选择企业类型">
                      <Option value="buyer">采购方</Option>
                      <Option value="seller">销售方</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={analyzing}
                      disabled={!serviceStatus?.available}
                      block
                    >
                      开始分析
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card title="经营状况分析" bordered={false}>
                {analyzing ? (
                  <div style={{ textAlign: 'center', padding: '50px' }}>
                    <Spin size="large" />
                    <div style={{ marginTop: '16px' }}>
                      <Text>AI正在分析中...</Text>
                    </div>
                  </div>
                ) : businessResult ? (
                  <div>
                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>企业名称：</Text>
                      <Text>{businessResult.companyName}</Text>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>经营状况：</Text>
                      <Tag color={getStatusColor(businessResult.status)} style={{ fontSize: '14px' }}>
                        {businessResult.status}
                      </Tag>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>综合评分：</Text>
                      <Progress
                        percent={businessResult.score}
                        status={businessResult.score < 40 ? 'exception' : 'success'}
                      />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>总体评价：</Text>
                      <Paragraph style={{ marginTop: '8px' }}>
                        {businessResult.summary}
                      </Paragraph>
                    </div>

                    {businessResult.strengths && businessResult.strengths.length > 0 && (
                      <div style={{ marginBottom: '16px' }}>
                        <Text strong style={{ color: '#52c41a' }}>优势：</Text>
                        <List
                          size="small"
                          dataSource={businessResult.strengths}
                          renderItem={(item) => (
                            <List.Item style={{ padding: '4px 0' }}>
                              <Text style={{ color: '#52c41a' }}>✓ {item}</Text>
                            </List.Item>
                          )}
                          style={{ marginTop: '8px' }}
                        />
                      </div>
                    )}

                    {businessResult.weaknesses && businessResult.weaknesses.length > 0 && (
                      <div style={{ marginBottom: '16px' }}>
                        <Text strong style={{ color: '#ff4d4f' }}>劣势：</Text>
                        <List
                          size="small"
                          dataSource={businessResult.weaknesses}
                          renderItem={(item) => (
                            <List.Item style={{ padding: '4px 0' }}>
                              <Text style={{ color: '#ff4d4f' }}>⚠ {item}</Text>
                            </List.Item>
                          )}
                          style={{ marginTop: '8px' }}
                        />
                      </div>
                    )}

                    {businessResult.recommendations && businessResult.recommendations.length > 0 && (
                      <div>
                        <Text strong style={{ color: '#1890ff' }}>改进建议：</Text>
                        <List
                          size="small"
                          dataSource={businessResult.recommendations}
                          renderItem={(item) => (
                            <List.Item style={{ padding: '4px 0' }}>
                              <Text style={{ color: '#1890ff' }}>💡 {item}</Text>
                            </List.Item>
                          )}
                          style={{ marginTop: '8px' }}
                        />
                      </div>
                    )}

                    <div style={{ marginTop: '16px' }}>
                      <Text type="secondary">
                        分析时间: {new Date(businessResult.analyzedAt).toLocaleString()}
                      </Text>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
                    <CheckCircleOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <div>请在左侧输入企业信息开始经营分析</div>
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </TabPane>

        {/* 自定义问题分析 */}
        <TabPane
          tab={
            <span>
              <QuestionCircleOutlined />
              自定义分析
            </span>
          }
          key="custom"
        >
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={12}>
              <Card title="问题配置" bordered={false}>
                <Form onFinish={handleCustomAnalysis} layout="vertical">
                  <Form.Item
                    label="分析问题"
                    name="question"
                    rules={[{ required: true, message: '请输入要分析的问题' }]}
                  >
                    <TextArea
                      placeholder="例如：这家企业的主要业务是什么？"
                      rows={3}
                    />
                  </Form.Item>

                  <Form.Item
                    label="上下文数据（可选）"
                    name="context"
                  >
                    <TextArea
                      placeholder="提供相关的背景数据或上下文信息"
                      rows={4}
                    />
                  </Form.Item>

                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={analyzing}
                      disabled={!serviceStatus?.available}
                      block
                    >
                      开始分析
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card title="分析结果" bordered={false}>
                {analyzing ? (
                  <div style={{ textAlign: 'center', padding: '50px' }}>
                    <Spin size="large" />
                    <div style={{ marginTop: '16px' }}>
                      <Text>AI正在思考中...</Text>
                    </div>
                  </div>
                ) : customResult ? (
                  <div>
                    <div style={{ marginBottom: '16px' }}>
                      <Text strong>问题：</Text>
                      <Paragraph style={{ marginTop: '8px', fontStyle: 'italic' }}>
                        {customResult.question}
                      </Paragraph>
                    </div>

                    <div>
                      <Text strong>AI回答：</Text>
                      <div style={{
                        marginTop: '8px',
                        padding: '16px',
                        backgroundColor: '#f6f6f6',
                        borderRadius: '6px',
                        lineHeight: '1.6'
                      }}>
                        {customResult.answer}
                      </div>
                    </div>

                    <div style={{ marginTop: '16px' }}>
                      <Text type="secondary">
                        分析时间: {new Date(customResult.analyzedAt).toLocaleString()}
                      </Text>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
                    <QuestionCircleOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <div>请在左侧输入问题开始自定义分析</div>
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default AIAnalysis;
