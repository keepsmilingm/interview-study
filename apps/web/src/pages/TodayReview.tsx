import { CheckCircleOutlined } from '@ant-design/icons';
import { history, useRequest } from '@umijs/max';
import { Button, Card, Empty, List, Progress, Space, Tag, Typography } from 'antd';
import React from 'react';
import { getTodayReviews } from '../services/api';
import type { ReviewRecord } from '../services/api';

export default function TodayReviewPage() {
  const { data, loading } = useRequest(getTodayReviews);
  const records = (data ?? []) as ReviewRecord[];

  return (
    <Space direction="vertical" size={18} style={{ width: '100%' }}>
      <Card style={{ borderRadius: 22 }}>
        <Typography.Title level={2}>今日复习任务</Typography.Title>
        <Typography.Paragraph type="secondary">
          到期题会优先出现，完成后系统会按自定义艾宾浩斯时间点安排下一次复习。
        </Typography.Paragraph>
        <Progress percent={records.length === 0 ? 100 : 0} strokeColor={{ from: '#1677ff', to: '#00b96b' }} />
      </Card>
      <Card loading={loading} style={{ borderRadius: 18 }}>
        {records.length ? (
          <List
            dataSource={records}
            renderItem={(record) => (
              <List.Item
                actions={[
                  <Button key="review" type="primary" onClick={() => history.push(`/questions/${record.question.id}`)}>
                    去复习
                  </Button>
                ]}
              >
                <List.Item.Meta
                  avatar={<CheckCircleOutlined style={{ color: record.question.module.color, fontSize: 24 }} />}
                  title={record.question.title}
                  description={
                    <Space wrap>
                      <Tag color={record.question.module.color}>{record.question.module.name}</Tag>
                      <span>第 {record.reviewStage + 1} 轮复习</span>
                      <span>到期：{new Date(record.nextReviewAt).toLocaleString()}</span>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        ) : (
          <Empty description="今天的复习任务已经清空，可以去随机挑战一下。" />
        )}
      </Card>
    </Space>
  );
}
