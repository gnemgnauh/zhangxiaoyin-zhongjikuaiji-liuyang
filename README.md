# 中级会计题库

基于刘阳老师 25 章教材的中级会计职称考试刷题应用。逐题闯关 + AI 答疑 + 错题管理，一站式备考工具。

## 功能

- **25 章逐题闯关** — 覆盖总论到民间非营利组织会计，共 398 道题目，支持单选、多选、判断三种题型
- **AI 智能答疑** — 接入 DeepSeek API，结合教材原文实时解答疑问。先讲原理再做题，附赠 7 大易错点专项提醒
- **错题本 + 重练** — 自动收集错题，支持逐题重做模式，答对自动移出、答错继续保留
- **易错点专区** — 刘阳老师归纳的 7 大易错类型（备抵科目方向、账面价值混淆、税费资本化等），结合个人错题数据可视化
- **学习进度追踪** — 每章正确率、总进度、错题统计一目了然，数据本地存储，刷新不丢失
- **Claude 风格 UI** — 温暖奶油色调、衬线标题字、舒适阅读排版

## 技术栈

React 19 + TypeScript + Vite + Tailwind CSS 4

## 快速开始

```bash
npm install
npm run dev
```

浏览器打开 http://localhost:5173

## 使用 AI 答疑

1. 在首页输入 DeepSeek API Key（前往 [platform.deepseek.com](https://platform.deepseek.com) 免费获取）
2. 进入任意章节开始做题
3. 右侧 AI 面板随时提问，AI 会结合当前章节教材原文作答

## 项目结构

```
src/
  components/     # React 组件
    App.tsx          主控中心（页面路由 + 全局状态）
    Sidebar.tsx      左侧导航栏（章节列表 + 统计）
    Dashboard.tsx    学习仪表盘（首页）
    ChapterView.tsx  章节详情页
    QuizMode.tsx     答题模式（核心组件）
    ChatPanel.tsx    AI 答疑面板
    WeakPoints.tsx   易错点专区
    WrongBook.tsx    错题本（浏览 + 重练）
  hooks/           # 自定义 Hook
    useProgress.ts   答题进度管理
    useLocalStorage.ts 本地持久化
    useChat.ts       AI 对话逻辑
  types/           # TypeScript 类型定义
  data/            # 题库 + 教材原文
    questions.json   398 道题目
    chapters/        25 章教材原文
    ai-skill.md      AI 角色设定
```

## License

MIT
