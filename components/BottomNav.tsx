'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Home, ListTodo, Calendar, Clock, FolderOpen, User } from 'lucide-react'
import Image from 'next/image'
import { useTheme } from '@/components/ThemeProvider'

export function BottomNav() {
  const router = useRouter()
  const pathname = usePathname()
  const { theme, name, customPhoto, gender } = useTheme()

  const isPink = theme === 'pink'
  const activeColor = isPink ? 'bg-[#fff0f3] text-[#8c6769]' : 'bg-[#eef4ff] text-[#496b99]'
  const hoverColor = isPink ? 'hover:bg-pink-50/60 text-gray-500' : 'hover:bg-blue-50/60 text-gray-500'

  const navItems = [
    { label: 'Home', path: '/home', icon: Home },
    { label: 'Tasks', path: '/tasks', icon: ListTodo },
    { label: 'Calendar', path: '/calendar', icon: Calendar },
    { label: 'Focus', path: '/focus', icon: Clock },
    { label: 'Files', path: '/files', icon: FolderOpen },
    { label: 'Profile', path: '/profile', icon: User },
  ]

  const isActive = (path: string) => pathname === path || pathname?.startsWith(path + '/')

  return (
    <>
      {/* Mobile Bottom Bar (< md) */}
      <div className="fixed md:hidden bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around items-center px-4 py-2 pb-6 shadow-[0_-4px_15px_rgba(0,0,0,0.03)] z-30">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon
          const active = isActive(item.path)
          return (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={`flex flex-col items-center gap-1 cursor-pointer transition-all ${
                active ? 'text-[rgb(var(--foreground))] scale-105 font-bold' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon size={22} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* Desktop & iPad Left Sidebar (>= md) */}
      <aside className="hidden md:flex fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-gray-100 flex-col justify-between p-6 z-30 shadow-sm">
        <div className="flex flex-col gap-8">
          {/* Brand / Logo */}
          <div className="flex items-center gap-3 px-2 cursor-pointer" onClick={() => router.push('/home')}>
            <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-gray-100 shadow-sm">
              <Image 
                src={customPhoto || (isPink ? '/images/ceklis.png' : '/images/gembok.png')} 
                alt="StudyBuddy" 
                fill 
                className="object-cover" 
              />
            </div>
            <div>
              <h1 className={`font-black text-xl tracking-tight ${isPink ? 'text-[#8c6769]' : 'text-[#496b99]'}`}>
                StudyBuddy
              </h1>
              <span className="text-[11px] font-semibold text-gray-400">Study Companion</span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.path)
              return (
                <button
                  key={item.path}
                  onClick={() => router.push(item.path)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all text-left ${
                    active ? `${activeColor} shadow-sm` : hoverColor
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* User Card at bottom of sidebar */}
        <div 
          onClick={() => router.push('/profile')}
          className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100 cursor-pointer hover:bg-gray-100 transition-colors"
        >
          <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-white shadow-sm">
            <Image 
              src={customPhoto || (gender === 'female' ? '/images/profile girl.png' : '/images/profile boy.png')} 
              alt="Profile" 
              fill 
              className="object-cover" 
            />
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-bold text-gray-900 truncate">{name}</span>
            <span className="text-[10px] text-gray-500 font-medium truncate">View Profile</span>
          </div>
        </div>
      </aside>
    </>
  )
}
