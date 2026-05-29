const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = 3001;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// 路由
app.use('/api/tasks', taskRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({ success: false, message: '接口不存在' });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({ success: false, message: '服务器内部错误', error: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📋 API 文档:`);
  console.log(`   GET    /api/tasks         - 获取任务列表`);
  console.log(`   GET    /api/tasks/:id     - 获取单个任务`);
  console.log(`   POST   /api/tasks         - 创建任务`);
  console.log(`   PUT    /api/tasks/:id     - 更新任务`);
  console.log(`   PATCH  /api/tasks/:id/toggle - 切换完成状态`);
  console.log(`   DELETE /api/tasks/:id     - 删除任务`);
  console.log(`   GET    /api/health        - 健康检查`);
});
