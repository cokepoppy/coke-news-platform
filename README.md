# AI 资讯运营工作台

一个面向 AI 资讯运营的前后端一体化工作台。当前版本已经打通首页“一键全自动发布”链路：自动抓取国外 AI 热点、筛选最热正文、调用 DeepSeek 写成公众号风格稿件、自动排版，并推送到微信公众号草稿箱。

## 前端截图

### 数据看板

![数据看板](docs/screenshots/dashboard.png)

### 企业知识库

![企业知识库](docs/screenshots/knowledge-base.png)

### 系统设置

![系统设置](docs/screenshots/settings.png)

### 发布中心

![发布中心](docs/screenshots/publishing.png)

### 发布历史

![发布历史](docs/screenshots/history.png)

### 一键发布弹窗

![一键发布弹窗](docs/screenshots/one-click-modal.png)

目录结构：

- `front/`：Vite + React 前端
- `backend/`：Express + TypeScript 后端

本次已补齐的一键全自动发布链路：

1. 首页点击“一键全自动发布”
2. 后端抓取 OpenAI、Anthropic、Google AI，以及可配置的 X/Twitter RSS 源
3. 提取正文后筛选最热 AI 资讯
4. 调用 DeepSeek 自动生成公众号风格稿件
5. 复用 `baoyu` 的 Markdown 转公众号 HTML 能力生成排版
6. 上传封面与正文图片，推送到微信公众号草稿箱
7. 全流程落库到 MySQL

启动方式：

```bash
docker compose up -d
npm install
npm run dev:backend
npm run dev:front
```

环境变量：

- 前端见 `front/.env.example`
- 后端见 `backend/.env.example`

说明：

- 由于本机常见会已有宿主机 MySQL 占用 `3306`，这里的 Docker MySQL 暴露端口改为 `3406`
