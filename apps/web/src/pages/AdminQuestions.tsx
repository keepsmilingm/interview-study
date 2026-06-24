import { PlusOutlined } from '@ant-design/icons';
import { ModalForm, ProFormCheckbox, ProFormSelect, ProFormText, ProFormTextArea, ProTable } from '@ant-design/pro-components';
import { useRequest } from '@umijs/max';
import { App, Button, Popconfirm, Space, Tag } from 'antd';
import React, { useState } from 'react';
import {
  createAdminQuestion,
  deleteAdminQuestion,
  getAdminQuestions,
  getModules,
  updateAdminQuestion
} from '../services/api';
import type { ModuleItem, Question, UpsertQuestionPayload } from '../services/api';

type QuestionFormValues = UpsertQuestionPayload & {
  tagsText?: string;
  followUpsText?: string;
  codeBlocksText?: string;
};

function toPayload(values: QuestionFormValues): UpsertQuestionPayload {
  return {
    ...values,
    tags: values.tagsText?.split(/[,\uff0c]/).map((item) => item.trim()).filter(Boolean) ?? [],
    followUps: values.followUpsText?.split(/\n/).map((item) => item.trim()).filter(Boolean) ?? [],
    codeBlocks: values.codeBlocksText ? JSON.parse(values.codeBlocksText) : []
  };
}

function toInitial(record?: Question): QuestionFormValues | undefined {
  if (!record) return undefined;
  return {
    ...record,
    moduleId: record.module.id,
    tagsText: record.tags.join(','),
    followUpsText: record.followUps.join('\n'),
    codeBlocksText: JSON.stringify(record.codeBlocks, null, 2)
  };
}

export default function AdminQuestionsPage() {
  const { message } = App.useApp();
  const [editing, setEditing] = useState<Question>();
  const [modalOpen, setModalOpen] = useState(false);
  const { data: modules } = useRequest(getModules);
  const { data, loading, refresh } = useRequest(() => getAdminQuestions());
  const moduleOptions = ((modules ?? []) as ModuleItem[]).map((item) => ({ label: item.name, value: item.id }));
  const questions = (data ?? []) as Question[];

  return (
    <>
      <ProTable<Question>
        rowKey="id"
        loading={loading}
        dataSource={questions}
        search={false}
        toolBarRender={() => [
          <Button
            key="new"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditing(undefined);
              setModalOpen(true);
            }}
          >
            新增题目
          </Button>
        ]}
        columns={[
          { title: '题目', dataIndex: 'title' },
          { title: '模块', render: (_, record) => <Tag color={record.module.color}>{record.module.name}</Tag> },
          { title: '难度', dataIndex: 'difficulty', width: 90 },
          { title: '高频', dataIndex: 'isHot', width: 80, render: (_, record) => (record.isHot ? <Tag color="volcano">高频</Tag> : '-') },
          {
            title: '操作',
            valueType: 'option',
            width: 150,
            render: (_, record) => [
              <a
                key="edit"
                onClick={() => {
                  setEditing(record);
                  setModalOpen(true);
                }}
              >
                编辑
              </a>,
              <Popconfirm
                key="delete"
                title="确认删除这道题？"
                onConfirm={async () => {
                  await deleteAdminQuestion(record.id);
                  void message.success('已删除');
                  refresh();
                }}
              >
                <a>删除</a>
              </Popconfirm>
            ]
          }
        ]}
      />
      <ModalForm<QuestionFormValues>
        title={editing ? '编辑题目' : '新增题目'}
        open={modalOpen}
        modalProps={{ destroyOnClose: true, onCancel: () => setModalOpen(false) }}
        initialValues={toInitial(editing)}
        onFinish={async (values) => {
          const payload = toPayload(values);
          if (editing) {
            await updateAdminQuestion(editing.id, payload);
          } else {
            await createAdminQuestion(payload);
          }
          void message.success('题目已保存');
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
