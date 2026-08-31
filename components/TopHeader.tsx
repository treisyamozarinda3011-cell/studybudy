'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { User } from 'lucide-react'
import { useTheme } from '@/components/ThemeProvider'

export function TopHeader({ title = "StudyBuddy" }: { title?: string }) {
  const router = useRouter()
  const { theme, customPhoto } = useTheme()
  const headerIcon = customPhoto || (theme === 'pink' ? '/images/ceklis.png' : '/images/gembok.png')

  return (
    <div className="flex justify-between items-center px-6 md:px-10 py-4 md:py-6 mt-2 bg-white/95 sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <div className="relative w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden flex items-center justify-center border border-gray-100 shadow-sm">
          <Image 
            src={headerIcon} 
            alt="Theme Icon" 
            fill
            className="object-cover"
          />
        </div>
        <h1 className="text-xl md:text-2xl font-bold text-[rgb(var(--foreground))] tracking-tight">{title}</h1>
      </div>
      <div 
        onClick={() => router.push('/profile')}
        className="flex items-center gap-2 text-[rgb(var(--foreground))] opacity-80 cursor-pointer hover:opacity-100 transition-opacity bg-gray-50 md:bg-gray-100/60 px-3 py-1.5 rounded-full border border-gray-100"
      >
        <User size={18} />
        <span className="text-xs font-bold">Profile</span>
      </div>
    </div>
  )
}
