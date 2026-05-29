SET NAMES utf8mb4;

-- 创建数据库
CREATE DATABASE IF NOT EXISTS todolist CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE todolist;

-- 创建任务表
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE,
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入示例数据
INSERT INTO tasks (title, description, completed, priority, due_date) VALUES
('完成项目文档', '编写项目的技术文档和使用说明', FALSE, 'high', '2026-06-01'),
('修复登录Bug', '用户反馈无法正常登录的问题', FALSE, 'high', '2026-05-30'),
('优化页面性能', '减少首屏加载时间', TRUE, 'medium', '2026-05-28'),
('设计新Logo', '为产品重新设计品牌标识', FALSE, 'low', '2026-06-15');
