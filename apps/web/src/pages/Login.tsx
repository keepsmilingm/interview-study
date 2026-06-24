import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { history, useRequest } from '@umijs/max';
import { App, Button, Card, Input, Segmented, Space, Typography } from 'antd';
import React, { useState } from 'react';
import { login, register } from '../services/api';
import type { AuthResult } from '../services/api';

type Mode = 'login' | 'register';

export default function LoginPage() {
  const { message } = App.useApp();
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const onSuccess = (result: AuthResult) => {
    localStorage.setItem('studyUserId', result.user.id);
    localStorage.setItem('studyUserName', result.user.displayName);
    localStorage.setItem('studyToken', result.token);
    void message.success(`欢迎回来，${result.user.displayName}`);
    history.push('/dashboard');
  };

  const { run, loading } = useRequest(
    () =>
      mode === 'login'
        ? login({ username, password })
        : register({ username, password, displayName: displayName || username }),
    { manual: true, onSuccess }
  );

  return (
    <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}>
      <Card style={{ width: 420, maxWidth: '100%', borderRadius: 24 }}>
        <Space direction="vertical" size={18} style={{ width: '100%' }}>
          <div>
            <Typography.Title level={2} style={{ marginBottom: 4 }}>
              {mode === 'login' ? '登录学习账号' : '创建学习账号'}
            </Typography.Title>
            <Typography.Text type="secondary">登录后复习记录会按用户隔离，不再混用 demo-user。</Typography.Text>
          </div>
          <Segmented
            block
            value={mode}
            onChange={(value) => setMode(value as Mode)}
            options={[
              { label: '登录', value: 'login' },
              { label: '注册', value: 'register' }
            ]}
          />
          {mode === 'register' ? (
            <Input
              size="large"
              placeholder="昵称"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          ) : null}
          <Input
            size="large"
            prefix={<UserOutlined />}
            placeholder="用户名"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          <Input.Password
            size="large"
            prefix={<LockOutlined />}
            placeholder="密码，至少 6 位"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button type="primary" size="large" block loading={loading} onClick={() => run()}>
            {mode === 'login' ? '登录' : '注册并登录'}
          </Button>
        </Space>
      </Card>
    </div>
  );
}
