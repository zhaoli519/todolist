const express = require('express');
const router = express.Router();
const db = require('../db');

// 获取所有任务（支持筛选和排序）
router.get('/', async (req, res) => {
  try {
    const { status, priority, sortBy = 'created_at', order = 'DESC' } = req.query;
    let sql = 'SELECT * FROM tasks WHERE 1=1';
    const params = [];

    if (status === 'completed') {
      sql += ' AND completed = TRUE';
    } else if (status === 'pending') {
      sql += ' AND completed = FALSE';
    }

    if (priority) {
      sql += ' AND priority = ?';
      params.push(priority);
    }

    const validSortFields = ['created_at', 'updated_at', 'due_date', 'priority', 'title'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    sql += ` ORDER BY ${sortField} ${sortOrder}`;

    const [tasks] = await db.execute(sql, params);
    res.json({ success: true, data: tasks });
  } catch (error) {
    console.error('获取任务列表失败:', error);
    res.status(500).json({ success: false, message: '获取任务列表失败', error: error.message });
  }
});

// 获取单个任务
router.get('/:id', async (req, res) => {
  try {
    const [tasks] = await db.execute('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (tasks.length === 0) {
      return res.status(404).json({ success: false, message: '任务不存在' });
    }
    res.json({ success: true, data: tasks[0] });
  } catch (error) {
    console.error('获取任务失败:', error);
    res.status(500).json({ success: false, message: '获取任务失败', error: error.message });
  }
});

// 创建任务
router.post('/', async (req, res) => {
  try {
    const { title, description, priority = 'medium', due_date } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ success: false, message: '任务标题不能为空' });
    }

    const [result] = await db.execute(
      'INSERT INTO tasks (title, description, priority, due_date) VALUES (?, ?, ?, ?)',
      [title.trim(), description || null, priority, due_date || null]
    );

    const [newTask] = await db.execute('SELECT * FROM tasks WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: newTask[0], message: '任务创建成功' });
  } catch (error) {
    console.error('创建任务失败:', error);
    res.status(500).json({ success: false, message: '创建任务失败', error: error.message });
  }
});

// 更新任务
router.put('/:id', async (req, res) => {
  try {
    const { title, description, completed, priority, due_date } = req.body;
    const taskId = req.params.id;

    const [existing] = await db.execute('SELECT * FROM tasks WHERE id = ?', [taskId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: '任务不存在' });
    }

    const updates = [];
    const values = [];

    if (title !== undefined) {
      if (title.trim() === '') {
        return res.status(400).json({ success: false, message: '任务标题不能为空' });
      }
      updates.push('title = ?');
      values.push(title.trim());
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (completed !== undefined) {
      updates.push('completed = ?');
      values.push(completed);
    }
    if (priority !== undefined) {
      updates.push('priority = ?');
      values.push(priority);
    }
    if (due_date !== undefined) {
      updates.push('due_date = ?');
      values.push(due_date);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: '没有要更新的字段' });
    }

    values.push(taskId);
    await db.execute(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`, values);

    const [updated] = await db.execute('SELECT * FROM tasks WHERE id = ?', [taskId]);
    res.json({ success: true, data: updated[0], message: '任务更新成功' });
  } catch (error) {
    console.error('更新任务失败:', error);
    res.status(500).json({ success: false, message: '更新任务失败', error: error.message });
  }
});

// 切换任务完成状态
router.patch('/:id/toggle', async (req, res) => {
  try {
    const taskId = req.params.id;
    const [existing] = await db.execute('SELECT * FROM tasks WHERE id = ?', [taskId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: '任务不存在' });
    }

    const newStatus = !existing[0].completed;
    await db.execute('UPDATE tasks SET completed = ? WHERE id = ?', [newStatus, taskId]);

    const [updated] = await db.execute('SELECT * FROM tasks WHERE id = ?', [taskId]);
    res.json({ success: true, data: updated[0], message: newStatus ? '任务已完成' : '任务已恢复' });
  } catch (error) {
    console.error('切换任务状态失败:', error);
    res.status(500).json({ success: false, message: '切换任务状态失败', error: error.message });
  }
});

// 删除任务
router.delete('/:id', async (req, res) => {
  try {
    const [existing] = await db.execute('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: '任务不存在' });
    }

    await db.execute('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: '任务删除成功' });
  } catch (error) {
    console.error('删除任务失败:', error);
    res.status(500).json({ success: false, message: '删除任务失败', error: error.message });
  }
});

module.exports = router;
