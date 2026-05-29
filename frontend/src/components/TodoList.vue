<template>
  <div class="todo-list">
    <!-- 添加任务表单 -->
    <div class="card add-task-card">
      <h2 class="card-title">📝 添加新任务</h2>
      <form @submit.prevent="handleAddTask" class="add-form">
        <div class="form-row">
          <div class="form-group flex-2">
            <label for="title">任务标题 <span class="required">*</span></label>
            <input
              id="title"
              v-model="newTask.title"
              type="text"
              placeholder="输入任务标题..."
              required
              maxlength="255"
            />
          </div>
          <div class="form-group">
            <label for="priority">优先级</label>
            <select id="priority" v-model="newTask.priority">
              <option value="low">🟢 低</option>
              <option value="medium">🟡 中</option>
              <option value="high">🔴 高</option>
            </select>
          </div>
          <div class="form-group">
            <label for="dueDate">截止日期</label>
            <input id="dueDate" v-model="newTask.due_date" type="date" />
          </div>
        </div>
        <div class="form-group">
          <label for="description">任务描述</label>
          <textarea
            id="description"
            v-model="newTask.description"
            placeholder="输入任务描述（可选）..."
            rows="2"
          ></textarea>
        </div>
        <button type="submit" class="btn btn-primary" :disabled="isAdding">
          <span v-if="isAdding">⏳ 添加中...</span>
          <span v-else>➕ 添加任务</span>
        </button>
      </form>
    </div>

    <!-- 筛选和统计 -->
    <div class="card filters-card">
      <div class="filters-row">
        <div class="filter-tabs">
          <button
            v-for="tab in filterTabs"
            :key="tab.value"
            class="filter-tab"
            :class="{ active: currentFilter === tab.value }"
            @click="currentFilter = tab.value"
          >
            {{ tab.label }}
            <span class="badge" :class="tab.badgeClass">{{ tab.count }}</span>
          </button>
        </div>
        <div class="sort-control">
          <select v-model="sortBy" @change="loadTasks">
            <option value="created_at">按创建时间</option>
            <option value="due_date">按截止日期</option>
            <option value="priority">按优先级</option>
            <option value="title">按标题</option>
          </select>
          <button class="sort-order-btn" @click="toggleSortOrder">
            {{ sortOrder === 'DESC' ? '↓' : '↑' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载任务中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-state card">
      <p>⚠️ {{ error }}</p>
      <button class="btn btn-secondary" @click="loadTasks">重试</button>
    </div>

    <!-- 空状态 -->
    <div v-else-if="filteredTasks.length === 0" class="empty-state card">
      <div class="empty-icon">🎉</div>
      <h3>{{ emptyTitle }}</h3>
      <p>{{ emptyMessage }}</p>
    </div>

    <!-- 任务列表 -->
    <div v-else class="tasks-container">
      <TransitionGroup name="task" tag="div">
        <div
          v-for="task in filteredTasks"
          :key="task.id"
          class="task-card"
          :class="{
            'task-completed': task.completed,
            [`priority-${task.priority}`]: true
          }"
        >
          <!-- 编辑模式 -->
          <div v-if="editingTask?.id === task.id" class="task-edit">
            <div class="form-row">
              <div class="form-group flex-2">
                <input v-model="editingTask.title" type="text" placeholder="任务标题" />
              </div>
              <div class="form-group">
                <select v-model="editingTask.priority">
                  <option value="low">🟢 低</option>
                  <option value="medium">🟡 中</option>
                  <option value="high">🔴 高</option>
                </select>
              </div>
              <div class="form-group">
                <input v-model="editingTask.due_date" type="date" />
              </div>
            </div>
            <div class="form-group">
              <textarea v-model="editingTask.description" rows="2" placeholder="任务描述"></textarea>
            </div>
            <div class="edit-actions">
              <button class="btn btn-sm btn-primary" @click="saveEdit">💾 保存</button>
              <button class="btn btn-sm btn-ghost" @click="cancelEdit">❌ 取消</button>
            </div>
          </div>

          <!-- 展示模式 -->
          <div v-else class="task-content">
            <div class="task-main">
              <button
                class="checkbox"
                :class="{ checked: task.completed }"
                @click="toggleTask(task)"
                :title="task.completed ? '标记为未完成' : '标记为已完成'"
              >
                <span v-if="task.completed">✓</span>
              </button>
              <div class="task-info">
                <h3 class="task-title" :class="{ strikethrough: task.completed }">
                  {{ task.title }}
                </h3>
                <p v-if="task.description" class="task-desc">{{ task.description }}</p>
                <div class="task-meta">
                  <span class="priority-badge" :class="`priority-${task.priority}`">
                    {{ priorityLabel(task.priority) }}
                  </span>
                  <span v-if="task.due_date" class="due-date" :class="{ overdue: isOverdue(task) && !task.completed }">
                    📅 {{ formatDate(task.due_date) }}
                  </span>
                  <span class="created-at">🕐 {{ formatDateTime(task.created_at) }}</span>
                </div>
              </div>
            </div>
            <div class="task-actions">
              <button class="action-btn" @click="startEdit(task)" title="编辑">✏️</button>
              <button class="action-btn" @click="deleteTask(task)" title="删除">🗑️</button>
            </div>
          </div>
        </div>
      </TransitionGroup>
    </div>

    <!-- 提示消息 -->
    <Transition name="toast">
      <div v-if="toast" class="toast" :class="toast.type">
        {{ toast.message }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { taskApi } from '../api/tasks.js'

// 状态
const tasks = ref([])
const loading = ref(false)
const error = ref(null)
const isAdding = ref(false)
const currentFilter = ref('all')
const sortBy = ref('created_at')
const sortOrder = ref('DESC')
const editingTask = ref(null)
const toast = ref(null)

const newTask = ref({
  title: '',
  description: '',
  priority: 'medium',
  due_date: ''
})

const filterTabs = computed(() => [
  { value: 'all', label: '全部', count: tasks.value.length, badgeClass: 'badge-primary' },
  { value: 'pending', label: '进行中', count: tasks.value.filter(t => !t.completed).length, badgeClass: 'badge-warning' },
  { value: 'completed', label: '已完成', count: tasks.value.filter(t => t.completed).length, badgeClass: 'badge-success' }
])

const filteredTasks = computed(() => {
  let result = tasks.value
  if (currentFilter.value === 'pending') {
    result = result.filter(t => !t.completed)
  } else if (currentFilter.value === 'completed') {
    result = result.filter(t => t.completed)
  }
  return result
})

const emptyTitle = computed(() => {
  if (currentFilter.value === 'completed') return '还没有已完成的任务'
  if (currentFilter.value === 'pending') return '没有进行中的任务'
  return '还没有任务'
})

const emptyMessage = computed(() => {
  if (currentFilter.value === 'completed') return '完成一些任务后会显示在这里'
  if (currentFilter.value === 'pending') return '太棒了！所有任务都完成了 🎉'
  return '点击上方按钮添加你的第一个任务吧'
})

// 加载任务
async function loadTasks() {
  loading.value = true
  error.value = null
  try {
    const params = {
      status: currentFilter.value === 'all' ? undefined : currentFilter.value,
      sortBy: sortBy.value,
      order: sortOrder.value
    }
    const res = await taskApi.getTasks(params)
    if (res.success) {
      tasks.value = res.data
    }
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// 添加任务
async function handleAddTask() {
  if (!newTask.value.title.trim()) return
  isAdding.value = true
  try {
    const res = await taskApi.createTask({
      title: newTask.value.title,
      description: newTask.value.description,
      priority: newTask.value.priority,
      due_date: newTask.value.due_date || null
    })
    if (res.success) {
      tasks.value.unshift(res.data)
      newTask.value = { title: '', description: '', priority: 'medium', due_date: '' }
      showToast('任务添加成功', 'success')
    }
  } catch (err) {
    showToast(err.message, 'error')
  } finally {
    isAdding.value = false
  }
}

// 切换完成状态
async function toggleTask(task) {
  try {
    const res = await taskApi.toggleTask(task.id)
    if (res.success) {
      const index = tasks.value.findIndex(t => t.id === task.id)
      if (index !== -1) {
        tasks.value[index] = res.data
      }
      showToast(res.message, 'success')
    }
  } catch (err) {
    showToast(err.message, 'error')
  }
}

// 开始编辑
function startEdit(task) {
  editingTask.value = {
    ...task,
    due_date: task.due_date ? task.due_date.split('T')[0] : ''
  }
}

// 保存编辑
async function saveEdit() {
  if (!editingTask.value.title.trim()) {
    showToast('任务标题不能为空', 'error')
    return
  }
  try {
    const res = await taskApi.updateTask(editingTask.value.id, {
      title: editingTask.value.title,
      description: editingTask.value.description,
      priority: editingTask.value.priority,
      due_date: editingTask.value.due_date || null
    })
    if (res.success) {
      const index = tasks.value.findIndex(t => t.id === editingTask.value.id)
      if (index !== -1) {
        tasks.value[index] = res.data
      }
      editingTask.value = null
      showToast('任务更新成功', 'success')
    }
  } catch (err) {
    showToast(err.message, 'error')
  }
}

// 取消编辑
function cancelEdit() {
  editingTask.value = null
}

// 删除任务
async function deleteTask(task) {
  if (!confirm(`确定要删除任务 "${task.title}" 吗？`)) return
  try {
    const res = await taskApi.deleteTask(task.id)
    if (res.success) {
      tasks.value = tasks.value.filter(t => t.id !== task.id)
      showToast('任务已删除', 'success')
    }
  } catch (err) {
    showToast(err.message, 'error')
  }
}

// 切换排序方向
function toggleSortOrder() {
  sortOrder.value = sortOrder.value === 'DESC' ? 'ASC' : 'DESC'
  loadTasks()
}

// 优先级标签
function priorityLabel(p) {
  const labels = { low: '低优先级', medium: '中优先级', high: '高优先级' }
  return labels[p] || p
}

// 格式化日期
function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diff = Math.ceil((date - now) / (1000 * 60 * 60 * 24))
  let prefix = ''
  if (diff === 0) prefix = '今天'
  else if (diff === 1) prefix = '明天'
  else if (diff === -1) prefix = '昨天'
  return `${prefix} ${date.toLocaleDateString('zh-CN')}`
}

function formatDateTime(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 判断是否逾期
function isOverdue(task) {
  if (!task.due_date) return false
  return new Date(task.due_date) < new Date().setHours(0, 0, 0, 0)
}

// 提示消息
function showToast(message, type = 'success') {
  toast.value = { message, type }
  setTimeout(() => { toast.value = null }, 3000)
}

// 监听筛选变化
watch(currentFilter, loadTasks)

onMounted(loadTasks)
</script>

<style scoped>
.card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 16px;
  color: #1f2937;
}

/* 表单样式 */
.form-row {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.form-group {
  flex: 1;
  min-width: 140px;
}

.form-group.flex-2 {
  flex: 2;
  min-width: 200px;
}

.form-group label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #4b5563;
  margin-bottom: 6px;
}

.required {
  color: #ef4444;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  font-size: 0.95rem;
  transition: all 0.2s;
  font-family: inherit;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group textarea {
  resize: vertical;
}

/* 按钮样式 */
.btn {
  padding: 10px 24px;
  border: none;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: #e5e7eb;
  color: #374151;
}

.btn-secondary:hover {
  background: #d1d5db;
}

.btn-ghost {
  background: transparent;
  color: #6b7280;
}

.btn-ghost:hover {
  background: #f3f4f6;
}

.btn-sm {
  padding: 6px 14px;
  font-size: 0.85rem;
}

/* 筛选栏 */
.filters-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-tabs {
  display: flex;
  gap: 8px;
}

.filter-tab {
  padding: 8px 16px;
  border: none;
  background: #f3f4f6;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  color: #6b7280;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.filter-tab:hover {
  background: #e5e7eb;
}

.filter-tab.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.badge {
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 999px;
  font-weight: 600;
}

.badge-primary {
  background: rgba(102, 126, 234, 0.15);
}

.filter-tab.active .badge-primary {
  background: rgba(255, 255, 255, 0.3);
}

.badge-warning {
  background: rgba(245, 158, 11, 0.15);
  color: #d97706;
}

.filter-tab.active .badge-warning {
  background: rgba(255, 255, 255, 0.3);
  color: white;
}

.badge-success {
  background: rgba(16, 185, 129, 0.15);
  color: #059669;
}

.filter-tab.active .badge-success {
  background: rgba(255, 255, 255, 0.3);
  color: white;
}

.sort-control {
  display: flex;
  gap: 8px;
  align-items: center;
}

.sort-control select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  background: white;
}

.sort-order-btn {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.875rem;
}

.sort-order-btn:hover {
  background: #f3f4f6;
}

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 60px;
  color: #6b7280;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 错误和空状态 */
.error-state,
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 1.25rem;
  color: #374151;
  margin-bottom: 8px;
}

.empty-state p {
  color: #9ca3af;
}

/* 任务卡片 */
.task-card {
  background: white;
  border-radius: 14px;
  padding: 20px;
  margin-bottom: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border-left: 4px solid transparent;
}

.task-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.task-card.priority-high {
  border-left-color: #ef4444;
}

.task-card.priority-medium {
  border-left-color: #f59e0b;
}

.task-card.priority-low {
  border-left-color: #10b981;
}

.task-completed {
  opacity: 0.7;
  background: #f9fafb;
}

.task-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.task-main {
  display: flex;
  gap: 14px;
  flex: 1;
}

.checkbox {
  width: 24px;
  height: 24px;
  border: 2px solid #d1d5db;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
  transition: all 0.2s;
  font-size: 0.875rem;
  color: white;
}

.checkbox:hover {
  border-color: #667eea;
}

.checkbox.checked {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
}

.task-info {
  flex: 1;
}

.task-title {
  font-size: 1.05rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 6px;
  line-height: 1.4;
}

.task-title.strikethrough {
  text-decoration: line-through;
  color: #9ca3af;
}

.task-desc {
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 10px;
  line-height: 1.5;
}

.task-meta {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.priority-badge {
  font-size: 0.75rem;
  padding: 3px 10px;
  border-radius: 6px;
  font-weight: 600;
}

.priority-badge.priority-high {
  background: #fef2f2;
  color: #dc2626;
}

.priority-badge.priority-medium {
  background: #fffbeb;
  color: #d97706;
}

.priority-badge.priority-low {
  background: #ecfdf5;
  color: #059669;
}

.due-date {
  font-size: 0.8rem;
  color: #6b7280;
}

.due-date.overdue {
  color: #ef4444;
  font-weight: 600;
}

.created-at {
  font-size: 0.8rem;
  color: #9ca3af;
}

.task-actions {
  display: flex;
  gap: 6px;
  opacity: 0;
  transition: opacity 0.2s;
}

.task-card:hover .task-actions {
  opacity: 1;
}

.action-btn {
  padding: 6px 10px;
  border: none;
  background: #f3f4f6;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #e5e7eb;
  transform: scale(1.1);
}

/* 编辑模式 */
.task-edit {
  padding: 4px;
}

.edit-actions {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}

/* 动画 */
.task-enter-active,
.task-leave-active {
  transition: all 0.3s ease;
}

.task-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}

.task-leave-to {
  opacity: 0;
  transform: translateX(50px);
}

/* Toast */
.toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 28px;
  border-radius: 10px;
  color: white;
  font-weight: 500;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.toast.success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.toast.error {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}

/* 响应式 */
@media (max-width: 640px) {
  .form-row {
    flex-direction: column;
  }

  .form-group {
    min-width: 100%;
  }

  .filters-row {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-tabs {
    justify-content: center;
  }

  .sort-control {
    justify-content: center;
  }

  .task-actions {
    opacity: 1;
  }

  .task-content {
    flex-direction: column;
  }
}
</style>
