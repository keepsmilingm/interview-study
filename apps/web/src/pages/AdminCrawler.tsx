import { ThunderboltOutlined } from '@ant-design/icons';
import { ModalForm, ProFormSelect, ProFormText, ProTable } from '@ant-design/pro-components';
import { useRequest } from '@umijs/max';
import { Alert, App, Button, Card, Space, Tag, Typography } from 'antd';
import React, { useState } from 'react';
import {
  createCrawlerSource,
  getCrawlerJobs,
  getCrawlerSources,
  getModules,
  runCrawlerSource,
  runCrawlerUrl
} from '../services/api';
import type { CrawlerJob, CrawlerSource, ModuleItem } from '../services/api';

export default function AdminCrawlerPage() {
  const { message } = App.useApp();
  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [urlModalOpen, setUrlModalOpen] = useState(false);
  const { data: modules } = useRequest(getModules);
  const { data: sources, loading: sourceLoading, refresh: refreshSources } = useRequest(getCrawlerSources);
  const { data: jobs, loading: jobLoading, refresh: refreshJobs } = useRequest(getCrawlerJobs);
  const moduleOptions = ((modules ?? []) as ModuleItem[]).map((item) => ({ label: item.name, value: item.id }));

  async function afterRun(createdCount: number) {
    void message.success(`已生成 ${createdCount} 条待审核草稿`);
    refreshJobs();
  }

  return (
    <Space direction="vertical" size={18} style={{ width: '100%' }}>
      <Card style={{ borderRadius: 18 }}>
        <Typography.Title level={2}>自动抓取题库</Typography.Title>
        <Typography.Paragraph type="secondary">
          抓取结果只会进入待审核池，答案会标记为待人工完善。建议优先抓公开题目索引页、团队内部文档或你确认可使用的资料源。
        </Typography.Paragraph>
        <Alert
          type="warning"
          showIcon
          message="注意版权和内容质量"
          description="系统只提取页面标题、正文摘要和疑似问题标题，不会自动生成标准答案。发布前请在待审核池里人工确认。"
        />
      </Card>

      <ProTable<CrawlerSource>
        rowKey="id"
        loading={sourceLoading}
        dataSource={(sources ?? []) as CrawlerSource[]}
        search={false}
        headerTitle="抓取源"
        toolBarRender={() => [
          <Button key="url" icon={<ThunderboltOutlined />} onClick={() => setUrlModalOpen(true)}>
            临时抓取 URL
          </Button>,
          <Button key="source" type="primary" onClick={() => setSourceModalOpen(true)}>
            新增抓取源
          </Button>
        ]}
        columns={[
          { title: '名称', dataIndex: 'name' },
          { title: 'URL', dataIndex: 'url', ellipsis: true },
          { title: '模块', render: (_, record) => <Tag color={record.module.color}>{record.module.name}</Tag> },
          {
            title: '操作',
            valueType: 'option',
            render: (_, record) => [
              <a
                key="run"
                onClick={async () => {
                  const result = await runCrawlerSource(record.id);
                  await afterRun(result.created.length);
                }}
              >
                立即抓取
              </a>
            ]
          }
        ]}
      />

      <ProTable<CrawlerJob>
        rowKey="id"
        loading={jobLoading}
        dataSource={(jobs ?? []) as CrawlerJob[]}
        search={false}
        headerTitle="最近抓取任务"
        columns={[
          { title: 'URL', dataIndex: 'url', ellipsis: true },
          {
            title: '状态',
            dataIndex: 'status',
            render: (_, record) => {
              const color = record.status === 'SUCCESS' ? 'green' : record.status === 'FAILED' ? 'red' : 'orange';
              return <Tag color={color}>{record.status}</Tag>;
            }
          },
          { title: '生成草稿', dataIndex: 'extractedCount', width: 100 },
          { title: '信息', dataIndex: 'message', ellipsis: true },
          { title: '时间', dataIndex: 'createdAt', valueType: 'dateTime' }
        ]}
      />

      <ModalForm<{ name: string; url: string; moduleId: string }>
        title="新增抓取源"
        open={sourceModalOpen}
        modalProps={{ destroyOnClose: true, onCancel: () => setSourceModalOpen(false) }}
        onFinish={async (values) => {
          await createCrawlerSource(values);
          void message.success('抓取源已保存');
          setSourceModalOpen(false);
          refreshSources();
          return true;
        }}
      >
        <ProFormText name="name" label="来源名称" rules={[{ required: true }]} />
        <ProFormText name="url" label="URL" rules={[{ required: true, type: 'url' }]} />
        <ProFormSelect name="moduleId" label="默认模块" options={moduleOptions} rules={[{ required: true }]} />
      </ModalForm>

      <ModalForm<{ name?: string; url: string; moduleId: string }>
        title="临时抓取 URL"
        open={urlModalOpen}
        modalProps={{ destroyOnClose: true, onCancel: () => setUrlModalOpen(false) }}
        onFinish={async (values) => {
          const result = await runCrawlerUrl(values);
          await afterRun(result.created.length);
          setUrlModalOpen(false);
          return true;
        }}
      >
        <ProFormText name="name" label="来源备注" />
        <ProFormText name="url" label="URL" rules={[{ required: true, type: 'url' }]} />
        <ProFormSelect name="moduleId" label="默认模块" options={moduleOptions} rules={[{ required: true }]} />
      </ModalForm>
    </Space>
  );
}
