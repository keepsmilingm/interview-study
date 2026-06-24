import { ReloadOutlined } from '@ant-design/icons';
import { history, useRequest } from '@umijs/max';
import { Button, Card, Space, Tag, Typography } from 'antd';
import React from 'react';
import { getRandomQuestion } from '../services/api';

export default function RandomPracticePage() {
  const { data, loading, refresh } = useRequest(() => getRandomQuestion());

  return (
    <Card
      loading={loading}
      style={{
        borderRadius: 24,
        minHeight: 420,
        background: 'linear-gradient(135deg, rgba(22,119,255,.12), rgba(0,185,107,.10))'
      }}
    >
      {data ? (
        <Space direction="vertical" size={18} style={{ width: '100%' }}>
          <Space wrap>
            <Tag color={data.module.color}>{data.module.name}</Tag>
            <Tag color="volcano">{data.isHot ? '高频题' : '随机题'}</Tag>
            <Tag>{data.difficulty}</Tag>
          </Space>
          <Typography.Title>{data.title}</Typography.Title>
          <Typography.Paragraph style={{ fontSize: 16 }}>{data.content}</Typography.Paragraph>
          <Space wrap>
            <Button type="primary" size="large" onClick={() => history.push(`/questions/${data.id}`)}>
              查看答案并复习
            </Button>
            <Button size="large" icon={<ReloadOutlined />} onClick={refresh}>
              再抽一道
            </Button>
          </Space>
        </Space>
      ) : null}
    </Card>
  );
}
