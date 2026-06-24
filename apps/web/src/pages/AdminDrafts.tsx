import { CheckCircleOutlined, CloseCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { ModalForm, ProFormCheckbox, ProFormSelect, ProFormText, ProFormTextArea, ProTable } from '@ant-design/pro-components';
import { useRequest } from '@umijs/max';
import { App, Button, Space, Tag } from 'antd';
import React, { useState } from 'react';
import {
  createQuestionDraft,
  getModules,
  getQuestionDrafts,
  publishDraft,
  rejectDraft
} from '../services/api';
import type { ModuleItem, QuestionDraft, UpsertQuestionPayload } from '../services/api';

type DraftFormValues = UpsertQuestionPayload & {
  tagsText?: string;
  followUpsText?: string;
  codeBlocksText?: string;
};

function toPayload(values: DraftFormValues): UpsertQuestionPayload {
  return {
    ...values,
    tags: values.tagsText?.split(/[,\uff0c]/).map((item) => item.trim()).filter(Boolean) ?? [],
    followUps: values.followUpsText?.split(/\n/).map((item) => item.trim()).filter(Boolean) ?? [],
    codeBlocks: values.codeBlocksText ? JSON.parse(values.codeBlocksText) : []
  };
}

const statusMap = {
  PENDING: { text: '待审核', color: 'orange' },
  PUBLISHED: { text: '已发布', color: 'green' },
  REJECTED: { text: '已拒绝', color: 'red' }
};

export default function AdminDraftsPage() {
  const { message } = App.useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const { data: modules } = useRequest(getModules);
  const { data, loading, refresh } = useRequest(getQuestionDrafts);
  const moduleOptions = ((modules ?? []) as ModuleItem[]).map((item) => ({ label: item.name, value: item.id }));
  const drafts = (data ?? []) as QuestionDraft[];

  return (
    <>
      <ProTable<QuestionDraft>
        rowKey="id"
        loading={loading}
        dataSource={drafts}
        search={false}
        toolBarRender={() => [
          <Button key="new" type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            新增草稿
          </Button>
        ]}
        columns={[
          { title: '题目', dataIndex: 'title' },
          { title: '模块', render: (_, record) => <Tag color={record.module.color}>{record.module.name}</Tag> },
          {
            title: '状态',
            dataIndex: 'status',
            render: (_, record) => <Tag color={statusMap[record.status].color}>{statusMap[record.status].text}</Tag>
          },
          { title: '来源', dataIndex: 'source' },
          {
            title: '操作',
            valueType: 'option',
            render: (_, record) =>
              record.status === 'PENDING'
                ? [
                    <a
                      key="publish"
                      onClick={async () => {
                        await publishDraft(record.id);
                        void message.success('已发布到正式题库');
                        refresh();
                      }}
                    >
                      <CheckCircleOutlined /> 发布
                    </a>,
                    <a
                      key="reject"
                      onClick={async () => {
                        await rejectDraft(record.id);
                        void message.success('已拒绝');
                        refresh();
                      }}
                    >
                      <CloseCircleOutlined /> 拒绝
                    </a>
                  ]
                : ['-']
          }
        ]}
      />
      <ModalForm<DraftFormValues>
        title="新增待审核题"
        open={modalOpen}
        modalProps={{ destroyOnClose: true, onCancel: () => setModalOpen(false) }}
        onFinish={async (values) => {
          await createQuestionDraft(toPayload(values));
          void message.success('已加入待审核池');
          setModalOpen(false);
          refresh();
          return true;
        }}
      >
        <ProFormText name="title" label="题目标题" rules={[{ required: true }]} />
        <ProFormSelect name="moduleId" label="模块" options={moduleOptions} rules={[{ required: true }]} />
        <Space style={{ width: '100%' }} align="start">
          <ProFormSelect
            name="difficulty"
            label="难度"
            width="sm"
            initialValue="MEDIUM"
            valueEnum={{ EASY: '简单', MEDIUM: '中等', HARD: '困难' }}
          />
          <ProFormSelect
            name="type"
            label="类型"
            width="sm"
            initialValue="CONCEPT"
            valueEnum={{ CONCEPT: '概念', CODING: '手写', SCENARIO: '场景', CHOICE: '选择' }}
          />
          <ProFormCheckbox name="isHot">高频题</ProFormCheckbox>
        </Space>
        <ProFormTextArea name="content" label="题目内容" rules={[{ required: true }]} />
        <ProFormTextArea name="answer" label="参考答案" rules={[{ required: true }]} />
        <ProFormTextArea name="analysis" label="解析" rules={[{ required: true }]} />
        <ProFormText name="tagsText" label="标签，逗号分隔" />
        <ProFormTextArea name="followUpsText" label="追问，每行一个" />
        <ProFormTextArea name="codeBlocksText" label="代码块 JSON" fieldProps={{ rows: 8 }} />
      </ModalForm>
    </>
  );
}
