import React, { useState, useEffect } from 'react';
import { Layout as AntLayout, Menu, theme, Badge, Avatar, Dropdown, Space, Typography } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  FileTextOutlined,
  BarChartOutlined,
  RobotOutlined,
  FileDoneOutlined,
  WifiOutlined,
  DisconnectOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import api from '../services/api';

const { Header, Content, Sider } = AntLayout;

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // 检查后端连接状态
  useEffect(() => {
    const checkBackendStatus = async () => {
      try {
        await api.get('/health');
        setBackendStatus('online');
      } catch (error) {
        setBackendStatus('offline');
      }
    };

    checkBackendStatus();
    const interval = setInterval(checkBackendStatus, 30000); // 每30秒检查一次

    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: <Link to="/">仪表板</Link>,
    },
    {
      key: '/invoices',
      icon: <FileTextOutlined />,
      label: <Link to="/invoices">发票管理</Link>,
    },
    {
      key: '/analysis',
      icon: <BarChartOutlined />,
      label: <Link to="/analysis">数据分析</Link>,
    },
    {
      key: '/ai',
      icon: <RobotOutlined />,
      label: <Link to="/ai">AI分析</Link>,
    },
    {
      key: '/reports',
      icon: <FileDoneOutlined />,
      label: <Link to="/reports">报告生成</Link>,
    },
  ];

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ];

  const getStatusIcon = () => {
    switch (backendStatus) {
      case 'online':
        return <WifiOutlined style={{ color: '#52c41a' }} />;
      case 'offline':
        return <DisconnectOutlined style={{ color: '#ff4d4f' }} />;
      default:
        return <DisconnectOutlined style={{ color: '#faad14' }} />;
    }
  };

  const getStatusText = () => {
    switch (backendStatus) {
      case 'online':
        return '服务正常';
      case 'offline':
        return '服务离线';
      default:
        return '检查中...';
    }
  };

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        background: '#001529'
      }}>
        <Space>
          <div style={{ color: 'white', fontSize: '18px', fontWeight: 'bold' }}>
            📊 发票分析系统
          </div>
          <Badge
            status={backendStatus === 'online' ? 'success' : backendStatus === 'offline' ? 'error' : 'processing'}
            text={
              <Typography.Text style={{ color: 'white', fontSize: '12px' }}>
                {getStatusText()}
              </Typography.Text>
            }
          />
        </Space>

        <Space>
          <Dropdown
            menu={{ items: userMenuItems }}
            placement="bottomRight"
            arrow
          >
            <Avatar
              style={{ cursor: 'pointer' }}
              icon={<UserOutlined />}
            />
          </Dropdown>
        </Space>
      </Header>

      <AntLayout>
        <Sider
          width={200}
          collapsedWidth={80}
          collapsed={collapsed}
          style={{
            background: colorBgContainer,
            boxShadow: '2px 0 8px rgba(0,0,0,0.1)'
          }}
          collapsible
          trigger={null}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            borderBottom: '1px solid #f0f0f0'
          }}>
            <Typography.Text strong>
              {collapsed ? '发票系统' : '发票分析系统'}
            </Typography.Text>
          </div>

          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            style={{ height: 'calc(100% - 73px)', borderRight: 0 }}
            items={menuItems}
          />

          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '8px',
            textAlign: 'center',
            borderTop: '1px solid #f0f0f0'
          }}>
            {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
              style: { fontSize: '16px', cursor: 'pointer' },
              onClick: () => setCollapsed(!collapsed),
            })}
          </div>
        </Sider>

        <AntLayout style={{ padding: '0 24px 24px' }}>
          <Content
            style={{
              padding: 24,
              margin: 0,
              minHeight: 280,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
              position: 'relative',
              zIndex: 1,
            }}
          >
            {children}
          </Content>
        </AntLayout>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
