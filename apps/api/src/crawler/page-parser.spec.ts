import { describe, expect, it } from 'vitest';
import { parseFetchedPage } from './page-parser';

describe('parseFetchedPage', () => {
  it('extracts page title, readable text and likely interview questions', () => {
    const html = `
      <html>
        <head><title>前端面试题整理</title><script>window.bad = true</script></head>
        <body>
          <h1>前端面试题整理</h1>
          <h2>什么是闭包？</h2>
          <p>闭包是函数和词法环境的组合。</p>
          <h2>说说事件循环的执行顺序</h2>
          <p>宏任务执行完成后会清空微任务队列。</p>
          <style>.hidden{display:none}</style>
        </body>
      </html>
    `;

    const result = parseFetchedPage(html, 'https://example.com/interview');

    expect(result.title).toBe('前端面试题整理');
    expect(result.text).toContain('闭包是函数和词法环境的组合');
    expect(result.questions).toEqual(['什么是闭包？', '说说事件循环的执行顺序']);
  });
});
