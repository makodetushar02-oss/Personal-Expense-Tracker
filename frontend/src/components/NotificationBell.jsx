import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Bell, Repeat } from 'lucide-react'

/**
 * Header notification bell that displays budget threshold warnings
 * and due recurring transaction alerts.
 */
function NotificationBell({ notifications = [] }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/85 bg-white/90 text-[#101A45] shadow-[0_6px_16px_-4px_rgba(16,26,69,0.12)] transition-colors hover:text-[#2563EB] dark:border-white/15 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:text-blue-400"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {notifications.length > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
            {notifications.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="fintech-card absolute right-0 z-40 mt-2 w-80 rounded-[20px] border p-3.5 shadow-xl">
            <div className="mb-2 flex items-center justify-between border-b border-slate-200/70 pb-2 dark:border-white/10">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#101A45]/70 dark:text-slate-300">
                Notifications ({notifications.length})
              </p>
            </div>

            {notifications.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                All caught up! No budget warnings or due recurring items.
              </p>
            ) : (
              <ul className="max-h-72 space-y-2 overflow-y-auto">
                {notifications.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      onClick={() => setIsOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl p-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      {item.kind === 'budget' ? (
                        <AlertTriangle
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            item.severity === 'exceeded'
                              ? 'text-rose-600'
                              : 'text-amber-500'
                          }`}
                        />
                      ) : (
                        <Repeat className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {item.title}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          {item.message}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default NotificationBell
