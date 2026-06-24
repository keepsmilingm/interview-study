import { BookOutlined, FireOutlined, ThunderboltOutlined, TrophyOutlined } from '@ant-design/icons';
import { history, useRequest } from '@umijs/max';
import { Button, Card, Col, Empty, Row, Space, Statistic, Typography, theme } from 'antd';
import React from 'react';
import { QuestionCard } from '../components/QuestionCard';
import { getDashboard } from '../services/api';
import type { DashboardData } from '../services/api';

export default function DashboardPage() {
  const { token } = theme.useToken();
  const { data, loading } = useRequest(getDashboard);
  const dashboard = data as DashboardData | undefined;

  return (
    <div>
      <Card
        loading={loading}
        style={{
          borderRadius: 24,
          marginBottom: 24,
          background: `linear-gradient(135deg, ${token.colorPrimaryBg}, ${token.colorBgContainer})`,
          overflow: 'hidden'
        }}
      >
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} lg={15}>
            <Typography.Title style={{ marginTop: 0 }}>今天继续冲前端面试</Typography.Title>
            <Typography.Paragraph type="secondary" style={{ fontSize: 16 }}>
              今日有 {dashboard?.dueReviewCount ?? 0} 道题等待复习，先清空记忆任务，再抽一题保持手感。
            </Typography.Paragraph>
            <Space wrap>
              <Button type="primary" size="large" icon={<ThunderboltOutlined />} onClick={() => history.push('/review/today')}>
                开始今日复习
              </Button>
              <Button size="large" onClick={() => history.push('/practice/random')}>
                随机挑战
              </Button>
            </Space>
          </Col>
          <Col xs={24} lg={9}>
            <Row gutter={[12, 12]}>
              <Col span={12}>
                <Statistic title="题库总量" value={dashboard?.questionCount ?? 0} prefix={<BookOutlined />} />
              </Col>
              <Col span={12}>
                <Statistic title="知识模块" value={dashboard?.moduleCount ?? 0} prefix={<FireOutlined />} />
              </Col>
              <Col span={12}>
                <Statistic title="已学习" value={dashboard?.learnedCount ?? 0} />
              </Col>
              <Col span={12}>
                <Statistic title="连续天数" value={dashboard?.streakDays ?? 0} suffix="天" prefix={<TrophyOutlined />} />
              </Col>
            </Row>
          </Col>
        </Row>
      </Card>

      <Typography.Title level={3}>高频推荐</Typography.Title>
      {dashboard?.hotQuestions?.length ? (
        <Row gutter={[18, 18]}>
          {dashboard.hotQuestions.map((question) => (
            <Col key={question.id} xs={24} md={12} xl={8}>
              <QuestionCard question={question} />
            </Col>
          ))}
        </Row>
      ) : (
        <Empty description="暂无推荐题，先初始化题库吧" />
      )}
    </div>
  );
}
