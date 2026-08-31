'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Home, ListTodo, Calendar, Clock, FolderOpen } from 'lucide-react'

export function BottomNav() {
  const router = useRouter()
  const pathname = usePathname()

  const navItemClass = (path: string) => {
    const active = pathname === path || pathname?.startsWith(path + '/')
    return `flex flex-col items-center gap-1 cursor-pointer transition-colors ${active ? 'text-[rgb(var(--foreground))]' : 'text-gray-400 hover:text-gray-600'}`
  }

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-between items-center px-8 py-3 pb-8 shadow-[0_-4px_15px_rgba(0,0,0,0.02)] z-20">
      <button onClick={() => router.push('/home')} className={navItemClass('/home')}>
        <Home size={24} />
        <span className="text-[10px] font-bold">Home</span>
      </button>
      <button onClick={() => router.push('/tasks')} className={navItemClass('/tasks')}>
        <ListTodo size={24} />
        <span className="text-[10px] font-bold">Tasks</span>
      </button>
      <button onClick={() => router.push('/calendar')} className={navItemClass('/calendar')}>
        <Calendar size={24} />
        <span className="text-[10px] font-bold">Calendar</span>
      </button>
      <button onClick={() => router.push('/focus')} className={navItemClass('/focus')}>
        <Clock size={24} />
        <span className="text-[10px] font-bold">Focus</span>
      </button>
      <button onClick={() => router.push('/files')} className={navItemClass('/files')}>
        <FolderOpen size={24} />
        <span className="text-[10px] font-bold">Files</span>
      </button>
    </div>
  )
}
