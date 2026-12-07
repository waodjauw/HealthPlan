/** "12 月 8 日"；不是今年则带上年份 */
function labelOf(date: string, today: string): string {
  const [y, m, d] = date.split('-').map(Number)
  const md = `${m} 月 ${d} 日`
  return date.slice(0, 4) === today.slice(0, 4) ? md : `${y} 年 ${md}`
}

/** 体验账号看到空白日期时的引导条：点一下跳到有示例数据的那天 */
export function DemoDataHint({
  target,
  today,
  onJump,
}: {
  target: string
  today: string
  onJump: (date: string) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onJump(target)}
      className="tap mb-4 flex w-full animate-[rise-in_0.2s_ease-out] items-center gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-left text-sm text-emerald-800 shadow-soft transition-colors hover:bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200 dark:hover:bg-emerald-950/50"
    >
      <span className="text-lg leading-none">👀</span>
      <span className="flex-1">
        体验账号的示例数据在{' '}
        <span className="font-semibold">{labelOf(target, today)}</span>，点此查看
      </span>
      <span aria-hidden className="text-lg leading-none text-emerald-500">
        ›
      </span>
    </button>
  )
}
