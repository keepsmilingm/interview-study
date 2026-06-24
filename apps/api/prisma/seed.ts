import { PrismaClient, Difficulty, QuestionType } from '@prisma/client';
import { hashPassword } from '../src/auth/password';

const prisma = new PrismaClient();

const modules = [
  { name: 'JavaScript 基础', slug: 'javascript', description: '作用域、闭包、原型、异步和事件循环。', color: '#1677ff', sort: 1 },
  { name: 'CSS 与布局', slug: 'css', description: '盒模型、布局、响应式、动画和工程实践。', color: '#00b96b', sort: 2 },
  { name: 'React', slug: 'react', description: 'Hooks、组件设计、状态管理和性能优化。', color: '#13c2c2', sort: 3 },
  { name: 'Vue', slug: 'vue', description: '响应式、组合式 API、组件通信和生态实践。', color: '#52c41a', sort: 4 },
  { name: '浏览器与网络', slug: 'browser-network', description: '渲染、缓存、HTTP、安全和性能。', color: '#ff7a1a', sort: 5 },
  { name: '工程化', slug: 'engineering', description: '构建工具、包管理、CI、规范和监控。', color: '#ff4d6d', sort: 6 },
  { name: '手写题', slug: 'coding', description: '高频手写实现和边界分析。', color: '#722ed1', sort: 7 }
];

const reviewRules = [
  { name: '第 1 次复习', offsetValue: 5, offsetUnit: 'minute', sort: 1 },
  { name: '第 2 次复习', offsetValue: 30, offsetUnit: 'minute', sort: 2 },
  { name: '第 3 次复习', offsetValue: 12, offsetUnit: 'hour', sort: 3 },
  { name: '第 4 次复习', offsetValue: 1, offsetUnit: 'day', sort: 4 },
  { name: '第 5 次复习', offsetValue: 2, offsetUnit: 'day', sort: 5 },
  { name: '第 6 次复习', offsetValue: 4, offsetUnit: 'day', sort: 6 },
  { name: '第 7 次复习', offsetValue: 7, offsetUnit: 'day', sort: 7 },
  { name: '第 8 次复习', offsetValue: 15, offsetUnit: 'day', sort: 8 },
  { name: '第 9 次复习', offsetValue: 30, offsetUnit: 'day', sort: 9 }
];

const questionTemplates = [
  {
    moduleSlug: 'javascript',
    title: '说说你对闭包的理解',
    tags: ['闭包', '作用域', '高频'],
    difficulty: Difficulty.EASY,
    type: QuestionType.CONCEPT,
    isHot: true,
    content: '解释闭包是什么，它解决了什么问题，以及使用闭包时需要注意哪些风险。',
    answer: '闭包是函数和其词法作用域的组合。内部函数即使在外部函数执行结束后，仍然可以访问外部函数中的变量。',
    analysis: '面试时要讲清楚三个点：词法作用域、变量被引用后不会被释放、闭包的应用场景与内存风险。',
    codeBlocks: [
      {
        title: '闭包计数器',
        language: 'javascript',
        code: 'function createCounter() {\\n  let count = 0;\\n  return function add() {\\n    count += 1;\\n    return count;\\n  };\\n}\\n\\nconst counter = createCounter();\\nconsole.log(counter());\\nconsole.log(counter());',
        output: '1\\n2'
      }
    ],
    followUps: ['闭包为什么可能造成内存泄漏？', '循环中使用闭包会遇到什么问题？']
  },
  {
    moduleSlug: 'javascript',
    title: '宏任务和微任务的执行顺序是什么',
    tags: ['事件循环', 'Promise', '异步'],
    difficulty: Difficulty.MEDIUM,
    type: QuestionType.CONCEPT,
    isHot: true,
    content: '说明浏览器事件循环中宏任务和微任务的执行顺序，并判断代码输出。',
    answer: '一次宏任务执行完成后，会清空当前微任务队列，然后浏览器可能进行渲染，再进入下一个宏任务。',
    analysis: 'Promise.then、queueMicrotask 属于微任务；setTimeout、setInterval、I/O 回调通常作为宏任务理解。',
    codeBlocks: [
      {
        title: '执行顺序示例',
        language: 'javascript',
        code: 'console.log(1);\\nsetTimeout(() => console.log(2));\\nPromise.resolve().then(() => console.log(3));\\nconsole.log(4);',
        output: '1\\n4\\n3\\n2'
      }
    ],
    followUps: ['async/await 和微任务是什么关系？', '浏览器渲染发生在什么时机？']
  },
  {
    moduleSlug: 'css',
    title: 'Flex 和 Grid 分别适合什么场景',
    tags: ['布局', 'Flex', 'Grid'],
    difficulty: Difficulty.EASY,
    type: QuestionType.SCENARIO,
    isHot: true,
    content: '比较 Flex 和 Grid 的设计目标，并说明实际业务中如何选择。',
    answer: 'Flex 更适合一维布局，Grid 更适合二维布局。列表、按钮组常用 Flex；仪表盘、图库、复杂页面结构更适合 Grid。',
    analysis: '不要只背属性，要结合一维/二维、内容优先/布局优先来回答。',
    codeBlocks: [
      {
        title: '卡片网格',
        language: 'css',
        code: '.cards {\\n  display: grid;\\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\\n  gap: 16px;\\n}'
      }
    ],
    followUps: ['flex: 1 代表什么？', 'Grid 的 auto-fit 和 auto-fill 有什么区别？']
  },
  {
    moduleSlug: 'react',
    title: 'useEffect 依赖数组如何正确理解',
    tags: ['Hooks', '副作用', '依赖'],
    difficulty: Difficulty.MEDIUM,
    type: QuestionType.CONCEPT,
    isHot: true,
    content: '解释 useEffect 依赖数组的作用，以及漏写依赖会产生什么问题。',
    answer: '依赖数组描述 effect 使用了哪些响应式值。漏写依赖可能导致闭包读取旧值，多写不稳定引用可能导致重复执行。',
    analysis: '回答要落到副作用同步外部系统，而不是把 useEffect 当生命周期函数背。',
    codeBlocks: [
      {
        title: '稳定依赖示例',
        language: 'tsx',
        code: 'useEffect(() => {\\n  document.title = `${count}`;\\n}, [count]);'
      }
    ],
    followUps: ['为什么函数依赖容易导致 effect 重复执行？', 'useMemo 和 useCallback 是否总是需要？']
  },
  {
    moduleSlug: 'vue',
    title: 'Vue 3 响应式原理和 Vue 2 有什么不同',
    tags: ['响应式', 'Proxy', 'defineProperty'],
    difficulty: Difficulty.MEDIUM,
    type: QuestionType.CONCEPT,
    isHot: true,
    content: '说明 Vue 2 和 Vue 3 响应式实现差异，以及 Proxy 带来的优势。',
    answer: 'Vue 2 主要基于 Object.defineProperty，Vue 3 基于 Proxy。Proxy 可以代理对象整体，更好处理新增属性、删除属性、数组下标等场景。',
    analysis: '回答时可以补充依赖收集、触发更新、ref/reactive 的使用差异。',
    codeBlocks: [],
    followUps: ['ref 和 reactive 如何选择？', '解构 reactive 为什么可能丢失响应式？']
  },
  {
    moduleSlug: 'browser-network',
    title: '从输入 URL 到页面展示发生了什么',
    tags: ['浏览器', '网络', '渲染'],
    difficulty: Difficulty.HARD,
    type: QuestionType.CONCEPT,
    isHot: true,
    content: '完整描述从输入 URL 到页面渲染完成的关键链路。',
    answer: '包括 URL 解析、DNS、TCP/TLS、HTTP 请求、缓存判断、HTML 解析、资源加载、构建 DOM/CSSOM、布局、绘制、合成等步骤。',
    analysis: '这类题要分层回答，不要堆名词。可以按网络层、浏览器解析层、渲染层、优化点组织。',
    codeBlocks: [],
    followUps: ['DNS 缓存有哪些层级？', '关键渲染路径如何优化？']
  },
  {
    moduleSlug: 'engineering',
    title: 'Vite 为什么启动比 Webpack 快',
    tags: ['Vite', 'Webpack', '构建'],
    difficulty: Difficulty.MEDIUM,
    type: QuestionType.CONCEPT,
    isHot: true,
    content: '比较 Vite 和 Webpack 在开发环境中的启动机制。',
    answer: 'Vite 开发阶段利用浏览器原生 ESM，按需转译和加载源码；Webpack 通常需要先构建依赖图并打包后再服务。',
    analysis: '可以补充依赖预构建、esbuild、HMR 粒度等点。',
    codeBlocks: [],
    followUps: ['Vite 生产环境为什么仍然使用 Rollup？', '依赖预构建解决什么问题？']
  },
  {
    moduleSlug: 'coding',
    title: '手写防抖 debounce',
    tags: ['手写题', '防抖', '高频'],
    difficulty: Difficulty.MEDIUM,
    type: QuestionType.CODING,
    isHot: true,
    content: '实现一个 debounce 函数，支持 this 和参数透传。',
    answer: '防抖的核心是在事件连续触发时清除上一次定时器，只在停止触发一段时间后执行。',
    analysis: '面试时要补充应用场景：搜索输入、窗口 resize、按钮防重复提交。',
    codeBlocks: [
      {
        title: 'debounce 实现',
        language: 'typescript',
        code: 'function debounce<T extends (...args: unknown[]) => void>(fn: T, delay = 300) {\\n  let timer: ReturnType<typeof setTimeout> | undefined;\\n  return function(this: unknown, ...args: Parameters<T>) {\\n    if (timer) clearTimeout(timer);\\n    timer = setTimeout(() => fn.apply(this, args), delay);\\n  };\\n}'
      }
    ],
    followUps: ['如何支持立即执行？', '防抖和节流有什么区别？']
  }
];

async function main() {
  await prisma.user.upsert({
    where: { username: 'demo' },
    create: {
      username: 'demo',
      displayName: 'Demo 学习者',
      passwordHash: hashPassword('demo123')
    },
    update: {
      displayName: 'Demo 学习者'
    }
  });

  for (const item of modules) {
    await prisma.module.upsert({
      where: { slug: item.slug },
      create: item,
      update: item
    });
  }

  for (const item of reviewRules) {
    const existing = await prisma.reviewRule.findFirst({ where: { sort: item.sort } });
    if (existing) {
      await prisma.reviewRule.update({ where: { id: existing.id }, data: item });
    } else {
      await prisma.reviewRule.create({ data: item });
    }
  }

  const moduleMap = new Map((await prisma.module.findMany()).map((item) => [item.slug, item.id]));

  for (const item of questionTemplates) {
    const moduleId = moduleMap.get(item.moduleSlug);
    if (!moduleId) continue;

    const existing = await prisma.question.findFirst({ where: { title: item.title } });
    const data = {
      title: item.title,
      content: item.content,
      answer: item.answer,
      analysis: item.analysis,
      moduleId,
      tags: item.tags,
      difficulty: item.difficulty,
      type: item.type,
      codeBlocks: item.codeBlocks,
      followUps: item.followUps,
      isHot: item.isHot,
      source: '内置初始题库'
    };

    if (existing) {
      await prisma.question.update({ where: { id: existing.id }, data });
    } else {
      await prisma.question.create({ data });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
