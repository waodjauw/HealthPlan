import axios from 'axios'
import type {
  DailySummary,
  Food,
  FoodCategoryCode,
  Nutrition,
} from '@healthplan/core'

const base = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

// Render 免费档休眠后冷启动实测约 50s，超时给足
export const api = axios.create({ baseURL: base, timeout: 90000 })

// ---- 慢请求感知：任一请求超过 SLOW_MS 还没回来，就通知界面提示「服务器唤醒中」 ----
const SLOW_MS = 3000
let slowCount = 0
const slowListeners = new Set<(slow: boolean) => void>()
const slowTimers = new WeakMap<object, ReturnType<typeof setTimeout> | 'fired'>()

function emitSlow() {
  slowListeners.forEach((fn) => fn(slowCount > 0))
}

function settle(config: object | undefined) {
  if (!config) return
  const t = slowTimers.get(config)
  slowTimers.delete(config)
  if (t === 'fired') {
    slowCount = Math.max(0, slowCount - 1)
    emitSlow()
  } else if (t) {
    clearTimeout(t)
  }
}

export function onSlowChange(fn: (slow: boolean) => void) {
  slowListeners.add(fn)
  fn(slowCount > 0)
  return () => {
    slowListeners.delete(fn)
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hp_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  slowTimers.set(
    config,
    setTimeout(() => {
      slowTimers.set(config, 'fired')
      slowCount++
      emitSlow()
    }, SLOW_MS),
  )
  return config
})

// 401 自动登出
api.interceptors.response.use(
  (res) => {
    settle(res.config)
    return res
  },
  (error) => {
    settle(error?.config)
    if (error?.response?.status === 401) {
      localStorage.removeItem('hp_token')
    }
    return Promise.reject(error)
  },
)

export interface AuthUser {
  id: string
  // 登录 / 注册接口返回 email；刷新页面时 GET /auth/me 只返回 id + username（来自 JWT），没有 email
  email?: string
  username: string
}

export interface AuthResult {
  token: string
  user: AuthUser
}

export const authApi = {
  async register(email: string, username: string, password: string) {
    const { data } = await api.post<AuthResult>('/auth/register', {
      email,
      username,
      password,
    })
    return data
  },
  async login(account: string, password: string) {
    const { data } = await api.post<AuthResult>('/auth/login', {
      account,
      password,
    })
    return data
  },
  async me() {
    const { data } = await api.get<{ user: AuthUser }>('/auth/me')
    return data.user
  },
}

export const foodsApi = {
  async builtin() {
    const { data } = await api.get<Food[]>('/foods/builtin')
    return data
  },
  async search(q: string, category?: FoodCategoryCode) {
    const { data } = await api.get<Food[]>('/foods/search', {
      params: { q, category },
    })
    return data
  },
  async myFoods() {
    const { data } = await api.get<Food[]>('/foods/me')
    return data
  },
  async create(payload: {
    name: string
    aliases?: string[]
    category: FoodCategoryCode
    per100g: Nutrition
    servings?: { label: string; grams: number; isDefault?: boolean }[]
    origin?: string
  }) {
    const { data } = await api.post<Food>('/foods', payload)
    return data
  },
  async remove(id: string) {
    await api.delete(`/foods/me/${id}`)
  },
}

export interface LogItem {
  id: string
  foodId: string
  foodName: string
  category: string
  date: string
  grams: number
  nutrition: Nutrition
  createdAt: string
}

export const logsApi = {
  async list(date: string) {
    const { data } = await api.get<LogItem[]>('/logs', { params: { date } })
    return data
  },
  async range(from: string, to: string) {
    const { data } = await api.get<LogItem[]>('/logs/range', {
      params: { from, to },
    })
    return data
  },
  async create(payload: {
    foodId: string
    date: string
    grams: number
  }) {
    const { data } = await api.post<LogItem>('/logs', payload)
    return data
  },
  async remove(id: string) {
    await api.delete(`/logs/${id}`)
  },
  async summary(date: string) {
    const { data } = await api.get<DailySummary>('/logs/summary', {
      params: { date },
    })
    return data
  },
}
