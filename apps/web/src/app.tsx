import { BulbOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons';
import type { RunTimeLayoutConfig } from '@umijs/max';
import { history } from '@umijs/max';
import { App, Button, ConfigProvider, Dropdown, Segmented, theme } from 'antd';
import type { MenuProps } from 'antd';
import React, { useState } from 'react';

type ThemeMode = 'light' | 'dark';

const themeColors = [
  { key: '#1677ff', label: '极客蓝' },
  { key: '#00b96b', label: '薄荷绿' },
  { key: '#ff7a1a', label: '活力橙' },
  { key: '#ff4d6d', label: '珊瑚红' }
];

export const rootContainer = (container: React.ReactNode) => {
  const Root = () => {
    const [mode, setMode] = useState<ThemeMode>('light');
    const [colorPrimary, setColorPrimary] = useState('#1677ff');

    const items: MenuProps['items'] = themeColors.map((item) => ({
      key: item.key,
      label: item.label,
      onClick: () => setColorPrimary(item.key)
    }));

    const algorithm = mode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm;

    return (
      <ConfigProvider
        theme={{
          algorithm,
          token: {
            colorPrimary,
            borderRadius: 12,
            fontFamily:
              'HarmonyOS Sans SC, Microsoft YaHei UI, Microsoft YaHei, PingFang SC, sans-serif'
          }
        }}
      >
        <App>
          <div style={{ minHeight: '100vh' }}>{container}</div>
          <div
            style={{
              position: 'fixed',
              right: 18,
              bottom: 18,
              zIndex: 1000,
              display: 'flex',
              gap: 8,
              padding: 8,
              borderRadius: 999,
              background: mode === 'dark' ? 'rgba(20,24,35,.86)' : 'rgba(255,255,255,.88)',
              boxShadow: '0 12px 36px rgba(22, 119, 255, .18)',
              backdropFilter: 'blur(14px)'
            }}
          >
            <Segmented
              size="small"
              value={mode}
              onChange={(value) => setMode(value as ThemeMode)}
              options={[
                { value: 'light', icon: <SunOutlined /> },
                { value: 'dark', icon: <MoonOutlined /> }
              ]}
            />
            <Dropdown menu={{ items }} placement="topRight">
              <Button size="small" shape="circle" icon={<BulbOutlined />} />
            </Dropdown>
          </div>
        </App>
      </ConfigProvider>
    );
  };

  return <Root />;
};

export const layout: RunTimeLayoutConfig = () => ({
  logo: false,
  menu: {
    locale: false
  },
  token: {
    sider: {
      colorMenuBackground: 'transparent'
    }
  },
  actionsRender: () => [],
  onMenuHeaderClick: () => history.push('/dashboard'),
  menuFooterRender: () => (
    <div style={{ padding: '0 16px 16px', color: '#8c8c8c', fontSize: 12 }}>
      让复习变得有节奏
    </div>
  )
});
