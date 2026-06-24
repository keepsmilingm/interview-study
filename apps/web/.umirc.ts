import { defineConfig } from '@umijs/max';

export default defineConfig({
  antd: {},
  access: {},
  model: {},
  initialState: {},
  request: {},
  layout: {
    title: '前端面试能量站',
    locale: false
  },
  npmClient: 'npm',
  routes: [
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', name: '学习首页', component: './Dashboard' },
    { path: '/questions', name: '题库', component: './Questions' },
    { path: '/questions/:id', name: '题目详情', component: './QuestionDetail', hideInMenu: true },
    { path: '/practice/random', name: '随机刷题', component: './RandomPractice' },
    { path: '/review/today', name: '今日复习', component: './TodayReview' },
    { path: '/admin/questions', name: '题目管理', component: './AdminQuestions' },
    { path: '/admin/drafts', name: '待审核池', component: './AdminDrafts' },
    { path: '/admin/import', name: '批量导入', component: './AdminImport' },
    { path: '/admin/crawler', name: '自动抓取', component: './AdminCrawler' },
    { path: '/admin/review-rules', name: '复习规则', component: './ReviewRules' },
    { path: '/login', name: '登录', component: './Login' }
  ],
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true
    }
  }
});
