'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useTheme } from '@/components/ThemeProvider'
import { useData } from '@/components/DataProvider'
import { TopHeader } from '@/components/TopHeader'
import { BottomNav } from '@/components/BottomNav'
import { 
  Pencil, 
  Timer, 
  CheckCircle2,
  Palette,
  Users,
  Check
} from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

export default function ProfilePage() {
  const router = useRouter()
  const { 
    theme, setTheme, 
    gender, setGender,
    name, setName,
    subtitle, setSubtitle,
    customPhoto, setCustomPhoto
  } = useTheme()
  
  const [isEditingName, setIsEditingName] = useState(false)
  const [isEditingSubtitle, setIsEditingSubtitle] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleLogout = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch (e) {
      console.error(e)
    }
    
    // Clear localStorage to reset the theme and data for the next user
    localStorage.clear()
    
    // Force a full page reload to clear React states (ThemeProvider & DataProvider)
    window.location.href = '/login'
  }

  const { tasks, focusStats } = useData()
  const tasksCompletedCount = tasks.filter(t => t.completed).length
  const totalMinutes = focusStats?.totalMinutes || 0
  const hoursStudiedStr = (totalMinutes / 60).toFixed(1).replace(/\.0$/, '') + 'h'

  // Theme derived values
  const headerIcon = customPhoto || (theme === 'pink' ? '/images/ceklis.png' : '/images/gembok.png')
  const profileImage = customPhoto || (gender === 'female' ? '/images/profile girl.png' : '/images/profile boy.png')
  
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setCustomPhoto(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }
  
  const statsCard1Bg = theme === 'pink' ? 'bg-[#fcedf0]' : 'bg-[#f4f7fe]'
  const statsCard1Text = theme === 'pink' ? 'text-[#b2767c]' : 'text-[#a2686e]' // Left card text color varies
  const statsCard2Bg = theme === 'pink' ? 'bg-[#fcfdec]' : 'bg-[#eef4ff]'
  const statsCard2Text = theme === 'pink' ? 'text-[#afaf60]' : 'text-[#5d7eb8]'

  const navItemClass = (active: boolean) => 
    `flex flex-col items-center gap-1 ${active ? 'text-[rgb(var(--foreground))]' : 'text-gray-400'}`

  return (
    <div className="flex flex-col min-h-screen w-full bg-white relative pb-20 md:pb-10 md:pl-64 overflow-y-auto">
      <TopHeader title="Profile" />

      {/* Main Content Responsive Grid */}
      <div className="px-6 md:px-10 mt-6 flex flex-col gap-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Avatar, User Info & Stats */}
          <div className="lg:col-span-5 flex flex-col items-center">
            {/* Profile Picture */}
            <div className="relative">
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handlePhotoUpload}
              />
              <div className={`w-36 h-36 rounded-full border-[3px] p-2 ${theme === 'pink' ? 'border-pink-300' : 'border-gray-500'}`}>
                <div className="w-full h-full rounded-full bg-[#f8f8f8] flex items-center justify-center overflow-hidden relative">
                  <Image 
                    src={profileImage} 
                    alt="Profile Picture" 
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-2 w-8 h-8 rounded-full bg-[#8c6769] flex items-center justify-center text-white border-2 border-white shadow-sm hover:brightness-110 active:scale-95"
              >
                <Pencil size={14} />
              </button>
            </div>

            {/* User Info */}
            <div className="mt-4 flex flex-col items-center gap-2">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="text-2xl font-bold text-gray-900 border-b border-gray-300 text-center focus:outline-none focus:border-gray-900 bg-transparent"
                    autoFocus
                    onBlur={() => setIsEditingName(false)}
                    onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                  />
                  <button onClick={() => setIsEditingName(false)} className="text-green-600 bg-green-50 p-1 rounded-full"><Check size={16} /></button>
                </div>
              ) : (
                <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setIsEditingName(true)}>
                  <h2 className="text-2xl font-bold text-gray-900">{name}</h2>
                  <Pencil size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              )}

              {isEditingSubtitle ? (
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="text" 
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="text-gray-500 font-medium text-center border-b border-gray-300 focus:outline-none focus:border-gray-500 bg-transparent w-64"
                    autoFocus
                    onBlur={() => setIsEditingSubtitle(false)}
                    onKeyDown={(e) => e.key === 'Enter' && setIsEditingSubtitle(false)}
                  />
                  <button onClick={() => setIsEditingSubtitle(false)} className="text-green-600 bg-green-50 p-1 rounded-full"><Check size={14} /></button>
                </div>
              ) : (
                <div className="flex items-center gap-2 cursor-pointer group mt-1" onClick={() => setIsEditingSubtitle(true)}>
                  <p className="text-gray-500 font-medium">{subtitle}</p>
                  <Pencil size={12} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex gap-4 w-full mt-8">
              <div className={`flex-1 rounded-3xl ${statsCard1Bg} p-6 flex flex-col items-center justify-center gap-2 border border-gray-100/50 shadow-sm`}>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#9c6267] shadow-sm mb-1">
                  <Timer size={20} />
                </div>
                <div className={`font-medium text-center ${statsCard1Text}`}>
                  <span className="text-lg font-bold">{hoursStudiedStr}</span>
                  <br />
                  <span className="text-xs font-semibold">Hours Studied</span>
                </div>
              </div>
              
              <div className={`flex-1 rounded-3xl ${statsCard2Bg} p-6 flex flex-col items-center justify-center gap-2 border border-gray-100/50 shadow-sm`}>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#4970ac] shadow-sm mb-1">
                  <CheckCircle2 size={20} />
                </div>
                <div className={`font-medium text-center ${statsCard2Text}`}>
                  <span className="text-lg font-bold">{tasksCompletedCount}</span>
                  <br />
                  <span className="text-xs font-semibold">Tasks Completed</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Settings & Logout */}
          <div className="lg:col-span-7 w-full flex flex-col gap-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Settings</h3>
              
              <div className="bg-[#fcfcfc] rounded-3xl p-3 border border-gray-100 shadow-sm flex flex-col gap-2">
                
                {/* App Theme Toggle */}
                <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#8cb0f1] text-white flex items-center justify-center flex-shrink-0">
                      <Palette size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">App Theme</h4>
                      <p className="text-xs text-gray-500 font-medium">Switch between Pink and Blue</p>
                    </div>
                  </div>
                  <div className="flex bg-[#f3f4f6] rounded-full p-1 w-24 h-10 relative cursor-pointer border border-gray-200" onClick={() => setTheme(theme === 'pink' ? 'blue' : 'pink')}>
                    <div className="absolute inset-0 flex items-center justify-center text-gray-400 pointer-events-none">
                      <span className="text-xs font-bold">⇄</span>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-between px-1 pointer-events-none">
                      <div className="w-8 h-8 rounded-full bg-[#fbbac6] opacity-30" />
                      <div className="w-8 h-8 rounded-full bg-[#b8cdf8] opacity-30" />
                    </div>
                    <div className={`absolute top-1 bottom-1 w-8 h-8 rounded-full shadow-md transition-all duration-300 border-[1.5px] border-[#6e4b4d] ${theme === 'pink' ? 'left-1 bg-[#fbbac6]' : 'left-[3.75rem] bg-[#b8cdf8]'}`} />
                  </div>
                </div>

                <div className="h-[1px] w-full bg-gray-100" />

                {/* Gender Toggle */}
                <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#f5a7b4] text-white flex items-center justify-center flex-shrink-0">
                      <Users size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">Pilih Gender</h4>
                      <p className="text-xs text-gray-500 font-medium">Perempuan atau Laki-laki</p>
                    </div>
                  </div>
                  <div className="flex bg-[#f3f4f6] rounded-full p-1 w-24 h-10 relative cursor-pointer border border-gray-200" onClick={() => setGender(gender === 'female' ? 'male' : 'female')}>
                    <div className="absolute inset-0 flex items-center justify-between px-3 pointer-events-none text-gray-400">
                      <span className="text-sm font-bold opacity-50">♀</span>
                      <span className="text-xs font-bold opacity-50">⇄</span>
                      <span className="text-sm font-bold opacity-50">♂</span>
                    </div>
                    <div className={`absolute top-1 bottom-1 w-8 h-8 rounded-full shadow-md transition-all duration-300 border-[1.5px] border-[#6e4b4d] flex items-center justify-center ${gender === 'female' ? 'left-1 bg-[#fbbac6]' : 'left-[3.75rem] bg-[#b8cdf8]'}`}>
                      <span className="text-sm font-bold text-[#6e4b4d]">{gender === 'female' ? '♀' : '♂'}</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Logout Button */}
            <button 
              onClick={handleLogout}
              className="w-full border-2 border-[rgb(var(--primary))] text-[rgb(var(--foreground))] font-bold text-base md:text-lg rounded-full py-4 transition-all hover:bg-[rgb(var(--primary))] hover:text-white active:scale-95 shadow-2xs"
            >
              Log Out from StudyBuddy
            </button>
          </div>

        </div>

      </div>

      <BottomNav />
    </div>
  )
}
