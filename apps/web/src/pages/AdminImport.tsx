import { useRequest } from '@umijs/max';
import { Alert, Button, Card, List, Space, Typography, App } from 'antd';
import React, { useState } from 'react';
import { importQuestionsJson } from '../services/api';
import type { QuestionDraft } from '../services/api';

const sample = [
  {
    title: '什么是 BFC',
    moduleSlug: 'css',
    content: '解释 BFC 的概念、触发方式和业务用途。',
    answer: 'BFC 是块级格式化上下文，可以隔离内部布局，常用于清除浮动、避免 margin 折叠等。',
    analysis: '回答时建议从定义、触发条件、解决问题三个角度展开。',
    tags: ['CSS', 'BFC', '布局'],
    difficulty: 'MEDIUM',
    type: 'CONCEPT',
    codeBlocks: [{ title: '触发 BFC', language: 'css', code: '.box { overflow: hidden; }' }],
    followUps: ['有哪些方式可以触发 BFC？'],
    isHot: true
  }
];

export default function AdminImportPage() {
  const { message } = App.useApp();
  const [jsonText, setJsonText] = useState(JSON.stringify(sample, null, 2));
  const [result, setResult] = useState<{ created: number; invalid: Array<{ index: number; reason: string }> }>();

  const { run, loading } = useRequest(
    async () => {
      const items = JSON.parse(jsonText) as unknown[];
      return importQuestionsJson(items);
    },
    {
      manual: true,
      onSuccess: (data: { created: QuestionDraft[]; invalid: Array<{ index: number; reason: string }> }) => {
        setResult({ created: data.created.length, invalid: data.invalid });
        void message.success(`成功导入 ${data.created.length} 道到待审核池`);
      },
      onError: (error: Error) => {
        void message.error(error.message || '导入失败，请检查 JSON');
      }
    }
  );

  return (
    <Space direction="vertical" size={18} style={{ width: '100%' }}>
      <Card style={{ borderRadius: 18 }}>
        <Typography.Title level={2}>JSON 批量导入</Typography.Title>
        <Typography.Paragraph type="secondary">
          导入内容会先进入待审核池，不会直接进入正式题库。字段里的 `moduleSlug` 要和模块 slug 对应。
        </Typography.Paragraph>
        <textarea
          value={jsonText}
          onChange={(event) => setJsonText(event.target.value)}
          style={{
            width: '100%',
            minHeight: 420,
            border: '1px solid #d9d9d9',
            borderRadius: 14,
            padding: 16,
            fontFamily: 'Consolas, monospace',
            fontSize: 13
          }}
        />
        <Button type="primary" size="large" loading={loading} style={{ marginTop: 16 }} onClick={() => run()}>
          导入到待审核池
        </Button>
      </Card>
      {result ? (
        <Card title="导入结果" style={{ borderRadius: 18 }}>
          <Alert type="success" message={`成功创建 ${result.created} 条草稿`} showIcon style={{ marginBottom: 12 }} />
          {result.invalid.length ? (
            <List
              header="无效数据"
              dataSource={result.invalid}
              renderItem={(item) => (
                <List.Item>
                  第 {item.index + 1} 行：{item.reason}
                </List.Item>
              )}
            />
          ) : null}
        </Card>
      ) : null}
    </Space>
  );
}
