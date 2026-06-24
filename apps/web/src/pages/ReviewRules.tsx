import { EditableProTable, ProColumns } from '@ant-design/pro-components';
import { useRequest } from '@umijs/max';
import { Card, Typography, App } from 'antd';
import React, { useState } from 'react';
import { createReviewRule, getReviewRules, updateReviewRule } from '../services/api';
import type { ReviewRule } from '../services/api';

export default function ReviewRulesPage() {
  const { message } = App.useApp();
  const [editableKeys, setEditableKeys] = useState<React.Key[]>([]);
  const { data, loading, refresh } = useRequest(getReviewRules);

  const columns: ProColumns<ReviewRule>[] = [
    { title: '名称', dataIndex: 'name', formItemProps: { rules: [{ required: true, message: '请输入名称' }] } },
    { title: '间隔数值', dataIndex: 'offsetValue', valueType: 'digit', formItemProps: { rules: [{ required: true }] } },
    {
      title: '单位',
      dataIndex: 'offsetUnit',
      valueType: 'select',
      valueEnum: {
        minute: { text: '分钟' },
        hour: { text: '小时' },
        day: { text: '天' }
      }
    },
    { title: '排序', dataIndex: 'sort', valueType: 'digit' },
    { title: '启用', dataIndex: 'enabled', valueType: 'switch' },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record, __, action) => [
        <a key="edit" onClick={() => action?.startEditable?.(record.id)}>
          编辑
        </a>
      ]
    }
  ];

  return (
    <Card style={{ borderRadius: 18 }}>
      <Typography.Title level={2}>艾宾浩斯复习时间点</Typography.Title>
      <Typography.Paragraph type="secondary">
        这些时间点会参与每道题的下次复习计算，可以按团队习惯调整。
      </Typography.Paragraph>
      <EditableProTable<ReviewRule>
        rowKey="id"
        loading={loading}
        columns={columns}
        value={data ?? []}
        recordCreatorProps={{
          record: () => ({
            id: `new-${Date.now()}`,
            name: '新的复习点',
            offsetValue: 1,
            offsetUnit: 'day',
            enabled: true,
            sort: (data?.length ?? 0) + 1
          })
        }}
        editable={{
          editableKeys,
          onChange: setEditableKeys,
          onSave: async (_, row) => {
            if (row.id.startsWith('new-')) {
              await createReviewRule({
                name: row.name,
                offsetValue: row.offsetValue,
                offsetUnit: row.offsetUnit,
                sort: row.sort
              });
            } else {
              await updateReviewRule(row.id, row);
            }
            void message.success('复习规则已保存');
            refresh();
          }
        }}
      />
    </Card>
  );
}
