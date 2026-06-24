import { FireOutlined, StarOutlined } from '@ant-design/icons';
import { history } from '@umijs/max';
import { Button, Card, Progress, Space, Tag, Typography, theme } from 'antd';
import React from 'react';
import type { Question } from '../services/api';

const difficultyText = {
  EASY: '简单',
  MEDIUM: '中等',
  HARD: '困难'
};

const difficultyColor = {
  EASY: 'green',
  MEDIUM: 'blue',
  HARD: 'orange'
};

type QuestionCardProps = {
  question: Question;
};

export function QuestionCard({ question }: QuestionCardProps) {
  const { token } = theme.useToken();

  return (
    <Card
      hoverable
      style={{
        height: '100%',
        borderRadius: 18,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: '0 10px 30px rgba(22,119,255,.08)'
      }}
      styles={{ body: { display: 'flex', flexDirection: 'column', minHeight: 244 } }}
    >
      <Space wrap style={{ marginBottom: 12 }}>
        <Tag color={question.module.color}>{question.module.name}</Tag>
        <Tag color={difficultyColor[question.difficulty]}>{difficultyText[question.difficulty]}</Tag>
        {question.isHot ? (
          <Tag color="volcano" icon={<FireOutlined />}>
            高频
          </Tag>
        ) : null}
      </Space>
      <Typography.Title level={4} style={{ marginTop: 0, fontSize: 18 }}>
        {question.title}
      </Typography.Title>
      <Typography.Paragraph type="secondary" ellipsis={{ rows: 2 }} style={{ flex: 1 }}>
        {question.content}
      </Typography.Paragraph>
      <Space wrap>
        {question.tags.slice(0, 3).map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </Space>
      <div style={{ marginTop: 16 }}>
        <Progress percent={question.isHot ? 72 : 36} showInfo={false} strokeColor={question.module.color} />
        <Space style={{ marginTop: 10, width: '100%', justifyContent: 'space-between' }}>
          <Button type="primary" onClick={() => history.push(`/questions/${question.id}`)}>
            开始学习
          </Button>
          <Button icon={<StarOutlined />} />
        </Space>
      </div>
    </Card>
  );
}
