'use client'

import { useTheme } from '@/components/ThemeProvider'
import { TopHeader } from '@/components/TopHeader'
import { BottomNav } from '@/components/BottomNav'
import { Folder, FileText, Timer, ChevronRight, Check } from 'lucide-react'
import { useData } from '@/components/DataProvider'
import Link from 'next/link'

export default function HomePage() {
  const { name, theme } = useTheme()
  const { folders, files, tasks, events, focusStats, toggleTask } = useData()

  // Theme-based colors
  const isPink = theme === 'pink'
  
  const leftCardBg = isPink ? 'bg-[#fcedf0]' : 'bg-[#f4f7fe]'
  const leftCardText = isPink ? 'text-[#8c6769]' : 'text-[#4a5568]' // darker colors for the text
  const leftCardNumber = isPink ? 'text-[#9c6267]' : 'text-[#4970ac]'
  
  const rightCardBg = 'bg-[#fcfdec]' // Light yellow in both themes it seems from design
  const rightCardText = 'text-[#4a5568]'
  const rightCardNumber = 'text-[#afaf60]'

  const focusBorder = isPink ? 'border-pink-200' : 'border-blue-200'
  const focusIconBg = isPink ? 'bg-[#8c6769]' : 'bg-[#4a5568]' // Darker shade for the icon bg
  const focusBtnBg = isPink ? 'bg-[#8c6769]' : 'bg-[#496b99]'

  const sectionTitleColor = isPink ? 'text-[#a27b7d]' : 'text-[#5d7eb8]'
  const sectionActionColor = isPink ? 'text-[#8c6769]' : 'text-[#496b99]'

  const taskBorder = isPink ? 'border-pink-200' : 'border-gray-200'
  const badgeImportantBg = isPink ? 'bg-[#e6f4ea] text-[#34a853]' : 'bg-[#e6f4ea] text-[#34a853]'

  return (
    <div className="flex flex-col min-h-screen w-full bg-white relative pb-20 md:pb-10 md:pl-64 overflow-y-auto overflow-x-hidden">
      <TopHeader />

      <div className="px-6 md:px-10 mt-6 flex flex-col gap-6">
        
        {/* Greeting */}
        <h2 className="text-2xl md:text-3xl font-bold text-[rgb(var(--foreground))]">
          Halo, {name.split(' ')[0]}!
        </h2>

        {/* Responsive Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column (lg:col-span-7) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Overview Cards */}
            <div className="flex gap-4">
              <div className={`flex-1 rounded-3xl ${leftCardBg} p-5 relative overflow-hidden`}>
                <div className="flex flex-col gap-1 z-10 relative">
                  <Folder size={20} className={leftCardText} />
                  <span className={`text-sm font-medium ${leftCardText} mt-2`}>Total Folder</span>
                  <span className={`text-2xl font-bold ${leftCardNumber}`}>{folders.length}</span>
                </div>
                <Folder size={80} className={`absolute -bottom-4 -right-4 opacity-10 ${leftCardNumber}`} strokeWidth={3} />
              </div>

              <div className={`flex-1 rounded-3xl ${rightCardBg} p-5 relative overflow-hidden`}>
                <div className="flex flex-col gap-1 z-10 relative">
                  <FileText size={20} className={rightCardText} />
                  <span className={`text-sm font-medium ${rightCardText} mt-2`}>Total File</span>
                  <span className={`text-2xl font-bold ${rightCardNumber}`}>{files.length}</span>
                </div>
                <FileText size={80} className={`absolute -bottom-4 -right-4 opacity-10 ${rightCardNumber}`} strokeWidth={3} />
              </div>
            </div>

            {/* Focus Widget */}
            <div className={`rounded-full border ${focusBorder} p-3 flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full ${focusIconBg} flex items-center justify-center text-white flex-shrink-0`}>
                  <Timer size={24} />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-[rgb(var(--foreground))] opacity-80 text-sm">Fokus Hari Ini</span>
                  <span className="text-xs text-[rgb(var(--foreground))] opacity-60">{focusStats.todayMinutes} menit diselesaikan</span>
                </div>
              </div>
              <Link href="/focus" className={`${focusBtnBg} text-white px-6 py-2.5 rounded-full text-sm font-bold mr-1 active:scale-95 transition-transform inline-block`}>
                Mulai
              </Link>
            </div>

            {/* Tasks Summary */}
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-end">
                <h3 className={`text-sm md:text-base font-bold ${sectionTitleColor}`}>Tugas Belum Selesai</h3>
                <Link href="/tasks" className={`text-sm font-bold ${sectionActionColor}`}>Lihat Semua</Link>
              </div>
              
              {tasks.filter(t => !t.completed).slice(0, 4).length === 0 ? (
                <div className="text-center py-6 text-sm text-gray-400 border border-dashed rounded-xl">Semua tugas selesai! Yay! 🎉</div>
              ) : (
                tasks.filter(t => !t.completed).slice(0, 4).map(task => (
                  <div key={task.id} className={`border ${taskBorder} rounded-2xl p-4 flex items-center gap-3 bg-white shadow-sm hover:shadow transition-all`}>
                    <button 
                      onClick={() => toggleTask(task.id)}
                      className={`w-6 h-6 rounded-lg border-2 ${isPink ? 'border-[#8c6769] text-[#8c6769] hover:bg-[#8c6769]/10' : 'border-[#496b99] text-[#496b99] hover:bg-[#496b99]/10'} flex items-center justify-center flex-shrink-0 transition-all active:scale-90 cursor-pointer`}
                      title="Tandai Selesai"
                      aria-label="Tandai Selesai"
                    >
                      {task.completed ? <Check size={16} strokeWidth={3} /> : null}
                    </button>
                    <div 
                      className="flex flex-col flex-1 cursor-pointer"
                      onClick={() => toggleTask(task.id)}
                    >
                      <span className={`font-bold text-[rgb(var(--foreground))] text-sm ${task.completed ? 'line-through text-gray-400' : ''}`}>
                        {task.title}
                      </span>
                      <div className="flex gap-2 mt-1">
                        <span className={task.priority === 'High' ? badgeImportantBg : "bg-gray-100 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase"}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column (lg:col-span-5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Upcoming Events */}
            <div className="flex flex-col gap-3 mb-6">
              <div className="flex justify-between items-end">
                <h3 className={`text-sm md:text-base font-bold ${sectionTitleColor}`}>Acara Mendatang</h3>
                <Link href="/calendar" className={`text-sm font-bold ${sectionActionColor}`}>Lihat Semua</Link>
              </div>
              
              {events.slice(0, 4).length === 0 ? (
                <div className="text-center py-6 text-sm text-gray-400 border border-dashed rounded-xl">Tidak ada acara mendatang.</div>
              ) : (
                events.slice(0, 4).map(event => {
                  const eventDate = new Date(event.date)
                  return (
                    <Link 
                      key={event.id} 
                      href="/calendar"
                      className={`border ${focusBorder} rounded-3xl p-4 flex items-center gap-4 bg-white shadow-sm hover:shadow-md hover:border-[#8c6769]/40 active:scale-[0.99] transition-all cursor-pointer`}
                    >
                      <div className="bg-white border border-gray-100 shadow-sm rounded-xl p-2 px-3 flex flex-col items-center justify-center min-w-[60px]">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                          {isNaN(eventDate.getTime()) ? 'SEP' : eventDate.toLocaleDateString('id-ID', { month: 'short' })}
                        </span>
                        <span className="text-xl font-bold text-[#8c6769]">
                          {isNaN(eventDate.getTime()) ? '16' : eventDate.getDate()}
                        </span>
                      </div>
                      <div className="flex flex-col flex-1">
                        <span className="font-bold text-[rgb(var(--foreground))] opacity-80">{event.title}</span>
                        <span className="text-xs text-[rgb(var(--foreground))] opacity-60 mt-0.5">{event.type}</span>
                      </div>
                      <ChevronRight size={20} className="text-gray-400" />
                    </Link>
                  )
                })
              )}
            </div>
          </div>

        </div>

      </div>

      <BottomNav />
    </div>
  )
}
