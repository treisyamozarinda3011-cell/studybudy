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
    <div className="flex justify-between items-center px-6 py-4 mt-4 bg-white/95 sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <div className="relative w-12 h-12 rounded-full overflow-hidden flex items-center justify-center">
          <Image 
            src={headerIcon} 
            alt="Theme Icon" 
            fill
            className="object-cover"
          />
        </div>
        <h1 className="text-xl font-bold text-[rgb(var(--foreground))]">{title}</h1>
      </div>
      <div 
        onClick={() => router.push('/profile')}
        className="flex flex-col items-center text-[rgb(var(--foreground))] opacity-80 cursor-pointer hover:opacity-100 transition-opacity"
      >
        <User size={24} />
        <span className="text-[10px] font-bold mt-1">Profile</span>
      </div>
    </div>
  )
}
