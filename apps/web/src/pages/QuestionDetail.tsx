import { CheckCircleOutlined, FrownOutlined, MehOutlined, SmileOutlined } from '@ant-design/icons';
import { useParams, useRequest } from '@umijs/max';
import { Alert, Button, Card, Divider, Skeleton, Space, Tag, Typography, App } from 'antd';
import React from 'react';
import { CodeCard } from '../components/CodeCard';
import { getQuestion, submitAnswer } from '../services/api';
import type { MasteryFeedback, Question, ReviewRecord } from '../services/api';

const feedbacks: Array<{ key: MasteryFeedback; label: string; icon: React.ReactNode; type: 'primary' | 'default' }> = [
  { key: 'perfect', label: '完全掌握', icon: <CheckCircleOutlined />, type: 'primary' },
  { key: 'normal', label: '基本掌握', icon: <SmileOutlined />, type: 'default' },
  { key: 'vague', label: '有点模糊', icon: <MehOutlined />, type: 'default' },
  { key: 'forgot', label: '完全不会', icon: <FrownOutlined />, type: 'default' }
];

export default function QuestionDetailPage() {
  const params = useParams();
  const { message } = App.useApp();
  const { data, loading, refresh } = useRequest(() => getQuestion(params.id ?? ''), {
    ready: Boolean(params.id)
  });
  const { run: answer, loading: answerLoading } = useRequest(submitAnswer, {
    manual: true,
    onSuccess: (record: ReviewRecord) => {
      void message.success(`已安排下次复习：${new Date(record.nextReviewAt).toLocaleString()}`);
      refresh();
    }
  });
  const question = data as Question | undefined;

  if (loading || !question) {
    return <Skeleton active />;
  }

  return (
    <Space direction="vertical" size={18} style={{ width: '100%' }}>
      <Card style={{ borderRadius: 22 }}>
        <Space wrap>
          <Tag color={question.module.color}>{question.module.name}</Tag>
          <Tag color={question.isHot ? 'volcano' : 'blue'}>{question.isHot ? '高频' : question.difficulty}</Tag>
          {question.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </Space>
        <Typography.Title>{question.title}</Typography.Title>
        <Typography.Paragraph style={{ fontSize: 16 }}>{question.content}</Typography.Paragraph>
      </Card>

      <Card title="先想一想，再看答案" style={{ borderRadius: 18 }}>
        <Typography.Title level={4}>参考答案</Typography.Title>
        <Typography.Paragraph>{question.answer}</Typography.Paragraph>
        <Divider />
        <Typography.Title level={4}>解析</Typography.Title>
        <Typography.Paragraph>{question.analysis}</Typography.Paragraph>
      </Card>

      {question.codeBlocks.map((block, index) => (
        <CodeCard key={`${block.title}-${index}`} block={block} />
      ))}

      <Card title="延伸追问" style={{ borderRadius: 18 }}>
        {question.followUps.length ? (
          <Space wrap>
            {question.followUps.map((item) => (
              <Tag key={item} color="processing">
                {item}
              </Tag>
            ))}
          </Space>
        ) : (
          <Alert type="info" message="这道题暂无追问，可以在后台继续补充。" />
        )}
      </Card>

      <Card title="这道题现在的掌握程度？" style={{ borderRadius: 18 }}>
        <Space wrap>
          {feedbacks.map((item) => (
            <Button
              key={item.key}
              type={item.type}
              icon={item.icon}
              loading={answerLoading}
              onClick={() => answer({ questionId: question.id, mastery: item.key })}
            >
              {item.label}
            </Button>
          ))}
        </Space>
      </Card>
    </Space>
  );
}
