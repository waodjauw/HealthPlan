import { useEffect, useState } from 'react'
import { onSlowChange } from '../lib/api'

/**
 * 后端部署在 Render 免费档，闲置后会休眠；首个请求要等它冷启动。
 * 任一请求超过 3 秒未返回时在顶部浮出提示，请求全部结束后自动消失。
 */
export function ServerWakeHint() {
  const [slow, setSlow] = useState(false)

  useEffect(() => onSlowChange(setSlow), [])

  if (!slow) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className="pop-in flex items-center gap-2.5 rounded-full border border-emerald-200/80 bg-white/95 px-4 py-2 text-sm text-slate-600 shadow-lift backdrop-blur-md dark:border-emerald-900/60 dark:bg-slate-900/95 dark:text-slate-300"
      >
        <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-500" />
        <span>
          服务器唤醒中，首次访问约需 30–60 秒
        </span>
      </div>
    </div>
  )
}
