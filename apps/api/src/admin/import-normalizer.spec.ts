import { describe, expect, it } from 'vitest';
import { normalizeQuestionImport } from './import-normalizer';

describe('normalizeQuestionImport', () => {
  it('normalizes a json array into pending question drafts', () => {
    const result = normalizeQuestionImport([
      {
        title: '什么是 BFC',
        moduleSlug: 'css',
        content: '解释 BFC 的概念和用途',
        answer: 'BFC 是块级格式化上下文。',
        analysis: '从隔离布局和清除浮动回答。',
        tags: 'CSS,BFC',
        difficulty: 'medium',
        type: 'concept',
        codeBlocks: [{ title: '示例', language: 'css', code: '.box { overflow: hidden; }' }],
        followUps: ['如何触发 BFC？'],
        isHot: true
      }
    ]);

    expect(result.valid).toHaveLength(1);
    expect(result.invalid).toHaveLength(0);
    expect(result.valid[0]).toMatchObject({
      title: '什么是 BFC',
      moduleSlug: 'css',
      difficulty: 'MEDIUM',
      type: 'CONCEPT',
      tags: ['CSS', 'BFC']
    });
  });

  it('collects invalid rows without throwing', () => {
    const result = normalizeQuestionImport([{ title: '缺字段' }, null]);

    expect(result.valid).toHaveLength(0);
    expect(result.invalid).toEqual([
      { index: 0, reason: 'moduleSlug is required' },
      { index: 1, reason: 'row must be an object' }
    ]);
  });
});
