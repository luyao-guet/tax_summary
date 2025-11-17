import React, { useState, useEffect } from 'react';
import {
  Typography,
  Upload,
  Button,
  Table,
  Space,
  message,
  Card,
  Input,
  DatePicker,
  Row,
  Col,
  Statistic,
  Spin,
  Modal,
  Form,
  Popconfirm,
  Dropdown
} from 'antd';
import {
  UploadOutlined,
  SearchOutlined,
  ReloadOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { UploadProps } from 'antd/es/upload/interface';
import type { MenuProps } from 'antd';
import dayjs from 'dayjs';
import api from '../services/api';

const { Title } = Typography;
const { RangePicker } = DatePicker;

interface Invoice {
  id: number;
  invoice_type: string;
  invoice_number: string;
  issue_date: string;
  buyer_name: string;
  seller_name: string;
  total_amount: number;
  tax_amount?: number;
  created_at: string;
}

interface InvoiceStats {
  totalInvoices: number;
  totalAmount: number;
  totalBuyers: number;
  totalSellers: number;
  avgAmount: number;
  maxAmount: number;
  minAmount: number;
}

interface InvoiceDetail {
  id?: number;
  item_name: string;
  specification?: string;
  unit?: string;
  quantity?: number;
  unit_price?: number;
  amount: number;
  tax_rate?: number;
  tax_amount?: number;
}

interface InvoiceFormData {
  id?: number;
  invoice_type: string;
  invoice_number: string;
  issue_date: string;
  buyer_name: string;
  buyer_tax_id?: string;
  seller_name: string;
  seller_tax_id?: string;
  total_amount: number;
  total_amount_chinese?: string;
  tax_amount?: number;
  remarks?: string;
  issuer?: string;
  details: InvoiceDetail[];
}

const InvoiceManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [stats, setStats] = useState<InvoiceStats | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);

  // 新增状态
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<InvoiceFormData | null>(null);
  const [form] = Form.useForm();

  // 添加调试渲染
  console.log('=== InvoiceManagement Render ===');
  console.log('invoices:', invoices?.length || 0, 'items');
  console.log('stats:', stats ? 'loaded' : 'null');
  console.log('loading:', loading);
  console.log('statsLoading:', statsLoading);
  console.log('================================');

  // 加载发票数据
  const loadInvoices = async (page = 1, pageSize = 10) => {
    console.log('=== loadInvoices called ===');
    console.log('page:', page, 'pageSize:', pageSize);
    setLoading(true);
    try {
      const params: any = {
        page,
        pageSize,
      };

      if (searchText) {
        params.search = searchText;
      }

      if (dateRange && dateRange[0] && dateRange[1]) {
        params.startDate = dateRange[0].format('YYYY-MM-DD');
        params.endDate = dateRange[1].format('YYYY-MM-DD');
      }

      console.log('Making API call with params:', params);
      const response = await api.get('/invoices', { params }) as any;

      console.log('API response received');
      console.log('Response data type:', typeof response);
      console.log('Response data keys:', Object.keys(response));
      console.log('Invoices data type:', typeof response.data);
      console.log('Invoices data length:', Array.isArray(response.data) ? response.data.length : 'not array');

      const invoiceData = response.data || [];
      const paginationData = response.pagination || {};

      setInvoices(invoiceData);
      setPagination({
        current: page,
        pageSize,
        total: paginationData.total || 0,
      });

      console.log('=== loadInvoices completed ===');
      console.log('Set invoices to:', invoiceData.length, 'items');
      console.log('Set pagination to:', { current: page, pageSize, total: paginationData.total || 0 });
    } catch (error) {
      console.error('=== loadInvoices failed ===');
      console.error('加载发票数据失败:', error);
      message.error('加载数据失败');
    } finally {
      setLoading(false);
      console.log('loadInvoices finished, loading set to false');
    }
  };

  // 加载统计数据
  const loadStats = async () => {
    console.log('=== loadStats called ===');
    setStatsLoading(true);
    try {
      console.log('Making stats API call...');
      const response = await api.get('/invoices/stats') as any;
      console.log('Stats API response received');
      console.log('Stats response data type:', typeof response);
      console.log('Stats response data keys:', Object.keys(response));
      console.log('Stats data type:', typeof response.data);

      const statsData = response.data || null;
      setStats(statsData);

      console.log('=== loadStats completed ===');
      console.log('Set stats to:', statsData ? 'data loaded' : 'null');
    } catch (error) {
      console.error('=== loadStats failed ===');
      console.error('加载统计数据失败:', error);
    } finally {
      setStatsLoading(false);
      console.log('loadStats finished, statsLoading set to false');
    }
  };

  useEffect(() => {
    console.log('InvoiceManagement component mounted, loading data...');
    loadInvoices();
    loadStats();
  }, []);

  // 添加调试信息来跟踪状态变化
  useEffect(() => {
    console.log('Invoices state changed:', invoices.length, 'items');
  }, [invoices]);

  useEffect(() => {
    console.log('Stats state changed:', stats);
  }, [stats]);

  // Excel文件上传配置
  const uploadProps: UploadProps = {
    name: 'file',
    action: '/api/invoices/import',
    accept: '.xls,.xlsx',
    maxCount: 1,
    beforeUpload: (file) => {
      const isExcel = file.type === 'application/vnd.ms-excel' ||
                     file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                     file.name.endsWith('.xls') ||
                     file.name.endsWith('.xlsx');

      if (!isExcel) {
        message.error('只允许上传Excel文件!');
        return false;
      }

      const isLt10M = file.size / 1024 / 1024 < 10;
      if (!isLt10M) {
        message.error('文件大小不能超过10MB!');
        return false;
      }

      return true;
    },
    onChange: (info) => {
      if (info.file.status === 'uploading') {
        setLoading(true);
      }

      if (info.file.status === 'done') {
        setLoading(false);
        message.success(`${info.file.name} 上传成功! ${info.file.response.message}`);
        loadInvoices(); // 重新加载数据
        loadStats(); // 重新加载统计
      } else if (info.file.status === 'error') {
        setLoading(false);
        message.error(`${info.file.name} 上传失败: ${info.file.response?.error || '未知错误'}`);
      }
    },
  };

  // JSON文件上传配置
  const jsonUploadProps: UploadProps = {
    name: 'file',
    action: '/api/invoices/import-json',
    accept: '.json',
    maxCount: 1,
    beforeUpload: (file) => {
      const isJson = file.type === 'application/json' || file.name.endsWith('.json');

      if (!isJson) {
        message.error('只允许上传JSON文件!');
        return false;
      }

      const isLt50M = file.size / 1024 / 1024 < 50;
      if (!isLt50M) {
        message.error('文件大小不能超过50MB!');
        return false;
      }

      return true;
    },
    onChange: (info) => {
      if (info.file.status === 'uploading') {
        setLoading(true);
      }

      if (info.file.status === 'done') {
        setLoading(false);
        message.success(`${info.file.name} 上传成功! ${info.file.response.message}`);
        loadInvoices(); // 重新加载数据
        loadStats(); // 重新加载统计
      } else if (info.file.status === 'error') {
        setLoading(false);
        message.error(`${info.file.name} 上传失败: ${info.file.response?.error || '未知错误'}`);
      }
    },
  };

  // 表格列配置
  const columns: ColumnsType<Invoice> = [
    {
      title: '发票号码',
      dataIndex: 'invoice_number',
      key: 'invoice_number',
      width: 150,
    },
    {
      title: '发票类型',
      dataIndex: 'invoice_type',
      key: 'invoice_type',
      width: 120,
    },
    {
      title: '开票日期',
      dataIndex: 'issue_date',
      key: 'issue_date',
      width: 120,
      render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-',
    },
    {
      title: '购买方',
      dataIndex: 'buyer_name',
      key: 'buyer_name',
      width: 200,
      ellipsis: true,
    },
    {
      title: '销售方',
      dataIndex: 'seller_name',
      key: 'seller_name',
      width: 200,
      ellipsis: true,
    },
    {
      title: '金额',
      dataIndex: 'total_amount',
      key: 'total_amount',
      width: 120,
      align: 'right',
      render: (amount: number) => `¥${amount?.toLocaleString() || 0}`,
    },
    {
      title: '税额',
      dataIndex: 'tax_amount',
      key: 'tax_amount',
      width: 100,
      align: 'right',
      render: (tax: number) => tax ? `¥${tax.toLocaleString()}` : '-',
    },
    {
      title: '导入时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => {
        const menuItems: MenuProps['items'] = [
          {
            key: 'edit',
            icon: <EditOutlined />,
            label: '编辑',
            onClick: () => handleEdit(record.id),
          },
          {
            key: 'delete',
            icon: <DeleteOutlined />,
            label: '删除',
            danger: true,
            onClick: () => {
              Modal.confirm({
                title: '确认删除',
                content: `确定要删除发票 "${record.invoice_number}" 吗？`,
                okText: '确定',
                cancelText: '取消',
                onOk: () => handleDelete(record.id),
              });
            },
          },
        ];

        return (
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        );
      },
    },
  ];

  // 搜索处理
  const handleSearch = () => {
    loadInvoices(1, pagination.pageSize);
  };

  // 重置搜索
  const handleReset = () => {
    setSearchText('');
    setDateRange(null);
    loadInvoices(1, pagination.pageSize);
  };

  // 分页变化
  const handleTableChange = (pagination: any) => {
    loadInvoices(pagination.current, pagination.pageSize);
  };

  // 删除发票
  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/invoices/${id}`);
      message.success('删除成功');
      loadInvoices();
      loadStats();
    } catch (error) {
      console.error('删除发票失败:', error);
      message.error('删除失败');
    }
  };

  // 编辑发票
  const handleEdit = async (id: number) => {
    try {
      const response = await api.get(`/invoices/${id}`);
      const invoiceData = response.data.data;
      setEditingInvoice(invoiceData);
      form.setFieldsValue({
        ...invoiceData,
        issue_date: dayjs(invoiceData.issue_date)
      });
      setEditModalVisible(true);
    } catch (error) {
      console.error('获取发票详情失败:', error);
      message.error('获取发票详情失败');
    }
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    try {
      const values = await form.validateFields();
      const formData = {
        ...values,
        issue_date: values.issue_date.format('YYYY-MM-DD')
      };

      await api.put(`/invoices/${editingInvoice?.id}`, formData);
      message.success('更新成功');
      setEditModalVisible(false);
      setEditingInvoice(null);
      form.resetFields();
      loadInvoices();
      loadStats();
    } catch (error) {
      console.error('更新发票失败:', error);
      message.error('更新失败');
    }
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditModalVisible(false);
    setEditingInvoice(null);
    form.resetFields();
  };

  return (
    <div>
      <Title level={2}>发票管理</Title>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Spin spinning={statsLoading}>
              <Statistic
                title="发票总数"
                value={stats?.totalInvoices || 0}
                valueStyle={{ color: '#1890ff' }}
              />
            </Spin>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Spin spinning={statsLoading}>
              <Statistic
                title="总金额"
                value={stats?.totalAmount || 0}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#52c41a' }}
              />
            </Spin>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Spin spinning={statsLoading}>
              <Statistic
                title="购买方数量"
                value={stats?.totalBuyers || 0}
                valueStyle={{ color: '#722ed1' }}
              />
            </Spin>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Spin spinning={statsLoading}>
              <Statistic
                title="销售方数量"
                value={stats?.totalSellers || 0}
                valueStyle={{ color: '#eb2f96' }}
              />
            </Spin>
          </Card>
        </Col>
      </Row>

      {/* 操作栏 */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8} lg={6}>
            <Upload {...jsonUploadProps}>
              <Button icon={<FileTextOutlined />} loading={loading}>
                导入JSON数据
              </Button>
            </Upload>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />} loading={loading}>
                导入Excel数据
              </Button>
            </Upload>
          </Col>

          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="搜索发票号/企业名称"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              suffix={<SearchOutlined onClick={handleSearch} style={{ cursor: 'pointer' }} />}
            />
          </Col>

          <Col xs={24} sm={12} md={8} lg={6}>
            <RangePicker
              placeholder={['开始日期', '结束日期']}
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null])}
              style={{ width: '100%' }}
            />
          </Col>

          <Col xs={24} sm={12} md={8} lg={6}>
            <Space>
              <Button type="primary" onClick={handleSearch}>
                搜索
              </Button>
              <Button onClick={handleReset}>
                重置
              </Button>
              <Button icon={<ReloadOutlined />} onClick={() => loadInvoices()}>
                刷新
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 发票列表 */}
      <Card>
        <div style={{ marginBottom: '16px', padding: '8px', background: '#f6f6f6', borderRadius: '4px' }}>
          <strong>调试信息:</strong> 发票数量: {(invoices || []).length}, 加载中: {loading ? '是' : '否'}, 统计数据: {stats ? '已加载' : '未加载'}
        </div>
        <Table
          columns={columns}
          dataSource={invoices || []}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 编辑发票模态框 */}
      <Modal
        title="编辑发票"
        open={editModalVisible}
        onOk={handleSaveEdit}
        onCancel={handleCancelEdit}
        width={800}
        maskClosable={false}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            invoice_type: '电子发票',
            details: [{}]
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="invoice_type"
                label="发票类型"
                rules={[{ required: true, message: '请选择发票类型' }]}
              >
                <Input placeholder="请输入发票类型" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="invoice_number"
                label="发票号码"
                rules={[{ required: true, message: '请输入发票号码' }]}
              >
                <Input placeholder="请输入发票号码" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="issue_date"
                label="开票日期"
                rules={[{ required: true, message: '请选择开票日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="total_amount"
                label="总金额"
                rules={[{ required: true, message: '请输入总金额' }]}
              >
                <Input type="number" placeholder="请输入总金额" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="buyer_name" label="购买方名称" rules={[{ required: true, message: '请输入购买方名称' }]}>
                <Input placeholder="请输入购买方名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="buyer_tax_id" label="购买方税号">
                <Input placeholder="请输入购买方税号" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="seller_name" label="销售方名称" rules={[{ required: true, message: '请输入销售方名称' }]}>
                <Input placeholder="请输入销售方名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="seller_tax_id" label="销售方税号">
                <Input placeholder="请输入销售方税号" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="remarks" label="备注">
            <Input.TextArea placeholder="请输入备注" rows={2} />
          </Form.Item>

          <Form.Item name="issuer" label="开票人">
            <Input placeholder="请输入开票人" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InvoiceManagement;
