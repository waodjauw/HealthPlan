import { logsApi, type AuthUser } from './api'
import { shiftDate } from './format'

// 体验账号：和登录页按钮用同一个构建时变量（见 README「部署」），未配置则首页不显示示例数据提示
const DEMO_ACCOUNT = import.meta.env.VITE_DEMO_ACCOUNT

// 体验账号示例记录所在日期；查不到最近记录（或请求失败）时用它兜底
export const DEMO_SAMPLE_DATE = '2026-12-08'

// 往前找最近记录的窗口：一年足够，也避免把访客多年积累的记录全拉下来
const LOOKBACK_DAYS = 365

/** 当前登录的是不是体验账号（VITE_DEMO_ACCOUNT 填邮箱或用户名都认） */
export function isDemoUser(user: AuthUser | null): boolean {
  if (!DEMO_ACCOUNT || !user) return false
  const acc = DEMO_ACCOUNT.trim().toLowerCase()
  // /auth/me 不返回 email，字段缺失时不能直接调 toLowerCase（2026-12-08 刷新页面黑屏就是这里抛的错）
  return (user.email ?? '').toLowerCase() === acc || (user.username ?? '').toLowerCase() === acc
}

/** 体验账号最近一次有记录的日期（不晚于 today），没有则返回示例日期 */
export async function latestDemoDate(today: string): Promise<string> {
  try {
    const rows = await logsApi.range(shiftDate(today, -LOOKBACK_DAYS), today)
    const latest = rows.reduce((max, r) => (r.date > max ? r.date : max), '')
    return latest || DEMO_SAMPLE_DATE
  } catch {
    return DEMO_SAMPLE_DATE
  }
}
