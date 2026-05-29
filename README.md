# ✅ Todo List 任务管理系统

> 基于 Vue 3 + Node.js + Express + MySQL 的全栈待办事项应用

---

## ✨ 功能特性

- **任务管理** — 创建、编辑、删除任务，支持行内编辑
- **完成状态** — 一键标记任务完成/未完成，带视觉反馈动画
- **优先级** — 高 / 中 / 低 三级优先级，左侧彩色边框直观区分
- **截止日期** — 支持设置到期日，逾期任务自动标红提醒
- **智能筛选** — 全部 / 进行中 / 已完成，实时统计各状态数量
- **多维度排序** — 按创建时间、截止日期、优先级、标题正/倒序排列
- **响应式设计** — 完美适配桌面端和移动端
- **优雅交互** — 列表增删过渡动画、Toast 消息提示

---

## 🛠 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + Vite + Axios + 原生 CSS |
| 后端 | Node.js + Express |
| 数据库 | MySQL 8.0 |

---

## 📁 项目结构

```
todolist/
├── backend/                 # 后端服务
│   ├── server.js           # Express 入口，路由挂载、中间件配置
│   ├── db.js               # MySQL 连接池配置
│   ├── init-db.sql         # 数据库初始化脚本（含示例数据）
│   ├── package.json
│   └── routes/
│       └── tasks.js        # 任务 CRUD + 筛选排序 API
│
├── frontend/               # 前端应用
│   ├── index.html
│   ├── vite.config.js      # Vite 配置（含 API 代理）
│   ├── package.json
│   └── src/
│       ├── main.js         # Vue 应用入口
│       ├── App.vue         # 页面骨架（Header / Main / Footer）
│       ├── api/
│       │   └── tasks.js    # Axios 封装，统一错误处理
│       └── components/
│           └── TodoList.vue    # 核心组件：表单 / 筛选 / 列表 / 编辑
│
└── README.md
```

---

## 🚀 快速开始

### 环境要求

- Node.js >= 16
- MySQL >= 5.7（已运行，端口 3306）

### 1. 克隆或进入项目目录

```bash
cd todolist
```

### 2. 初始化数据库

在 MySQL 中执行初始化脚本，自动创建数据库、表和示例数据：

```bash
mysql -u root -proot123456 < backend/init-db.sql
```

> 默认数据库配置：`用户名 root / 密码 root123456 / 端口 3306`
> 如需修改，请同时编辑 `backend/db.js`

### 3. 启动后端服务

```bash
cd backend
npm install
npm start
```

后端将在 `http://localhost:3001` 启动，控制台输出 API 列表和数据库连接状态。

### 4. 启动前端开发服务器

```bash
cd frontend
npm install
npm run dev
```

前端将在 `http://localhost:5173` 启动，并自动代理 `/api` 请求到后端。

### 5. 访问应用

打开浏览器访问 http://localhost:5173

---

## 🔌 API 接口文档

| 方法 | 路径 | 参数 | 说明 |
|------|------|------|------|
| `GET` | `/api/health` | — | 服务健康检查 |
| `GET` | `/api/tasks` | `?status=` `?priority=` `?sortBy=` `?order=` | 获取任务列表，支持筛选和排序 |
| `GET` | `/api/tasks/:id` | — | 获取单个任务详情 |
| `POST` | `/api/tasks` | `{title, description?, priority?, due_date?}` | 创建新任务 |
| `PUT` | `/api/tasks/:id` | `{title?, description?, completed?, priority?, due_date?}` | 全量更新任务 |
| `PATCH` | `/api/tasks/:id/toggle` | — | 切换任务完成状态 |
| `DELETE` | `/api/tasks/:id` | — | 删除任务 |

### 筛选参数示例

```
GET /api/tasks?status=pending&priority=high&sortBy=due_date&order=ASC
```

---

## 🗄 数据库设计

```sql
CREATE TABLE tasks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,           -- 任务标题
  description TEXT,                             -- 任务描述
  completed   BOOLEAN DEFAULT FALSE,            -- 是否完成
  priority    ENUM('low','medium','high') DEFAULT 'medium',  -- 优先级
  due_date    DATE,                             -- 截止日期
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## ⚙️ 配置说明

### 后端数据库配置

编辑 `backend/db.js`：

```js
const pool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root123456',   // ← 修改为你的密码
  database: 'todolist'
});
```

### 前端代理配置

编辑 `frontend/vite.config.js`：

```js
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:3001',  // ← 后端地址
      changeOrigin: true
    }
  }
}
```

---

## 📱 界面预览

```
┌─────────────────────────────────────┐
│  ✓ Todo List                        │
│  高效管理你的每一天                  │
├─────────────────────────────────────┤
│  📝 添加新任务                       │
│  ┌─────────────┬─────┬────────┐    │
│  │ 任务标题 *   │优先级│截止日期 │    │
│  └─────────────┴─────┴────────┘    │
│  ┌─────────────────────────────┐   │
│  │ 任务描述（可选）...          │   │
│  └─────────────────────────────┘   │
│  [➕ 添加任务]                      │
├─────────────────────────────────────┤
│  [全部 4] [进行中 2] [已完成 2]  ↓  │
├─────────────────────────────────────┤
│  ◻ 完成项目文档                    │
│    编写项目的技术文档和使用说明      │
│    🔴 高优先级  📅 今天 2026/6/1   │
├─────────────────────────────────────┤
│  ☑ 优化页面性能                    │
│    减少首屏加载时间 ~~删除线~~      │
│    🟡 中优先级  🕐 5月29日 10:00  │
└─────────────────────────────────────┘
```

---

## 🐛 常见问题

| 问题 | 解决方案 |
|------|---------|
| `localhost:5173` 打不开 | 确认前后端服务已启动；尝试 `http://127.0.0.1:5173` 或本机 IP |
| MySQL 连接失败 | 检查 MySQL 服务是否启动、用户名密码是否正确 |
| 插入中文报错 | 确保 `init-db.sql` 开头包含 `SET NAMES utf8mb4;` |
| 端口被占用 | 修改 `server.js` 或 `vite.config.js` 中的端口号 |

---

## 📄 License

MIT
