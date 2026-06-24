import { SearchOutlined } from '@ant-design/icons';
import { useRequest } from '@umijs/max';
import { Card, Col, Input, Radio, Row, Select, Space, Typography } from 'antd';
import React, { useState } from 'react';
import { QuestionCard } from '../components/QuestionCard';
import { getModules, getQuestions } from '../services/api';
import type { ModuleItem, Question } from '../services/api';

export default function QuestionsPage() {
  const [module, setModule] = useState<string>();
  const [difficulty, setDifficulty] = useState<string>();
  const [keyword, setKeyword] = useState<string>();
  const { data: modules } = useRequest(getModules);
  const { data: questions, loading } = useRequest(() => getQuestions({ module, difficulty, keyword }), {
    refreshDeps: [module, difficulty, keyword]
  });
  const moduleList = (modules ?? []) as ModuleItem[];
  const questionList = (questions ?? []) as Question[];

  return (
    <div>
      <Typography.Title level={2}>题库卡片墙</Typography.Title>
      <Card style={{ borderRadius: 18, marginBottom: 18 }}>
        <Space wrap size="middle">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索题目、解析、知识点"
            style={{ width: 260 }}
            onChange={(event) => setKeyword(event.target.value || undefined)}
          />
          <Select
            allowClear
            placeholder="选择模块"
            style={{ width: 180 }}
            options={moduleList.map((item) => ({ label: item.name, value: item.slug }))}
            onChange={setModule}
          />
          <Radio.Group
            optionType="button"
            buttonStyle="solid"
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
            options={[
              { label: '全部', value: undefined },
              { label: '简单', value: 'EASY' },
              { label: '中等', value: 'MEDIUM' },
              { label: '困难', value: 'HARD' }
            ]}
          />
        </Space>
      </Card>
      <Row gutter={[18, 18]}>
        {questionList.map((question) => (
          <Col key={question.id} xs={24} md={12} xl={8}>
            <QuestionCard question={question} />
          </Col>
        ))}
      </Row>
      {loading ? <Card loading style={{ marginTop: 18 }} /> : null}
    </div>
  );
}
