import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  config => {
    console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`)
    return config
  },
  error => Promise.reject(error)
)

// 响应拦截器
api.interceptors.response.use(
  response => response.data,
  error => {
    const message = error.response?.data?.message || error.message || '请求失败'
    console.error('[API Error]', message)
    return Promise.reject(new Error(message))
  }
)

export const taskApi = {
  // 获取任务列表
  getTasks(params = {}) {
    return api.get('/tasks', { params })
  },

  // 获取单个任务
  getTask(id) {
    return api.get(`/tasks/${id}`)
  },

  // 创建任务
  createTask(data) {
    return api.post('/tasks', data)
  },

  // 更新任务
  updateTask(id, data) {
    return api.put(`/tasks/${id}`, data)
  },

  // 切换完成状态
  toggleTask(id) {
    return api.patch(`/tasks/${id}/toggle`)
  },

  // 删除任务
  deleteTask(id) {
    return api.delete(`/tasks/${id}`)
  },

  // 健康检查
  healthCheck() {
    return api.get('/health')
  }
}
