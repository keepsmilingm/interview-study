import { CopyOutlined } from '@ant-design/icons';
import { App, Button, Card, Typography, theme } from 'antd';
import React from 'react';
import type { CodeBlock } from '../services/api';

type CodeCardProps = {
  block: CodeBlock;
};

export function CodeCard({ block }: CodeCardProps) {
  const { message } = App.useApp();
  const { token } = theme.useToken();

  return (
    <Card
      size="small"
      title={
        <span>
          {block.title}
          <Typography.Text type="secondary" style={{ marginLeft: 8, fontSize: 12 }}>
            {block.language}
          </Typography.Text>
        </span>
      }
      extra={
        <Button
          size="small"
          icon={<CopyOutlined />}
          onClick={() => {
            void navigator.clipboard.writeText(block.code);
            void message.success('代码已复制');
          }}
        >
          复制
        </Button>
      }
      style={{ borderRadius: 14, overflow: 'hidden' }}
      styles={{ body: { padding: 0 } }}
    >
      <pre
        style={{
          margin: 0,
          padding: 18,
          overflowX: 'auto',
          background: token.colorBgLayout,
          color: token.colorText,
          fontSize: 13,
          lineHeight: 1.7
        }}
      >
        <code>{block.code}</code>
      </pre>
      {block.output ? (
        <div style={{ padding: 16, borderTop: `1px solid ${token.colorBorderSecondary}` }}>
          <Typography.Text strong>运行结果</Typography.Text>
          <pre style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap' }}>{block.output}</pre>
        </div>
      ) : null}
    </Card>
  );
}
