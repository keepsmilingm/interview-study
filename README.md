# 前端面试能量站

一个偏学习 App 风格的前端面试题复习系统，支持 PC / 移动端响应式体验、卡片式题库、随机刷题、今日复习、自定义艾宾浩斯复习时间点、日夜模式和 Ant Design 主题色切换。

## 技术栈

- 前端：Umi Max、React、TypeScript、Ant Design 5、ProComponents
- 后端：NestJS、Prisma
- 数据库：MySQL
- 当前用户：第一版使用 `demo-user` 跑通单用户学习闭环
- 登录：后端提供轻量注册 / 登录，前端保存当前用户 id 并通过 `x-user-id` 隔离学习记录

## 功能范围

- 学习首页：今日复习、题库统计、高频推荐
- 题库卡片墙：搜索、模块筛选、难度筛选
- 题目详情：答案解析、代码块展示、运行结果、追问、掌握度反馈
- 随机刷题：随机抽取高频题和普通题
- 今日复习：按 `nextReviewAt` 展示到期任务
- 艾宾浩斯规则：后台可新增、编辑、启停复习时间点
- 题目管理：后台新增、编辑、删除正式题
- 待审核池：导入或手动新增的题先进入草稿池，审核后发布
- 批量导入：支持 JSON 批量导入到待审核池
- 自动抓取：支持保存抓取源、临时抓取 URL、生成待审核草稿和任务记录
- 登录注册：支持轻量学习账号，默认种子用户 `demo / demo123`
- 主题：浅色 / 深色切换，主题色切换
- 后端 API：题库、模块、随机题、答题反馈、复习任务、复习规则、仪表盘

## 本地启动

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 MySQL

创建数据库：

```sql
CREATE DATABASE interview_study DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

复制后端环境变量：

```bash
copy apps\api\.env.example apps\api\.env
```

然后修改 `apps/api/.env`：

```env
DATABASE_URL="mysql://root:password@localhost:3306/interview_study"
PORT=3001
```

### 3. 生成表结构和种子题库

```bash
npm --workspace apps/api run prisma:generate
npm --workspace apps/api run prisma:migrate
npm --workspace apps/api run seed
```

种子数据会创建：

- 默认账号：`demo`
- 默认密码：`demo123`
- 默认艾宾浩斯复习时间点
- 初始前端面试题库

## 自动抓取题库

进入：

```txt
/admin/crawler
```

支持两种方式：

- 新增抓取源：保存常用 URL 和默认模块，后续可重复运行。
- 临时抓取 URL：一次性输入 URL 和默认模块，立即抓取。

抓取逻辑：

- 只支持 `http` / `https`。
- 提取页面标题、正文摘要和疑似问题标题。
- 生成的题目只进入 `/admin/drafts` 待审核池。
- 自动生成的答案会标记为“待人工完善”，需要人工补充后再发布。

抓取适合这些来源：

- 团队内部前端面试题文档
- 公开的题目索引页
- 你确认可以使用的技术资料页面

不建议直接抓取未经授权的大段文章内容。正式发布前请检查来源、重复题和答案质量。

### 4. 启动后端

```bash
npm run dev:api
```

后端地址：

```txt
http://localhost:3001/api
```

### 5. 启动前端

```bash
npm run dev:web
```

前端默认地址以 Umi 输出为准，通常是：

```txt
http://localhost:8000
```

## 验证命令

```bash
npm --workspace apps/api test
npm --workspace apps/api run build
npm --workspace apps/web run typecheck
npm --workspace apps/web run build
```

## 后续建议

- 加登录体系，把 `demo-user` 替换为真实用户。
- 把轻量登录升级为 JWT / Session，并增加管理员角色。
- 增加 Markdown / Excel 批量导入。
- 代码展示升级为 Shiki 高亮或 Monaco 在线练习。
- 增加浏览器通知、邮件或企业微信复习提醒。
- 扩充种子题库到 100-150 道。
