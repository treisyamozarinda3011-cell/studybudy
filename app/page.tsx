'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function SplashScreen() {
  const router = useRouter()

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/login')
    }, 2500) // Redirect after 2.5 seconds

    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="flex flex-1 flex-col items-center justify-center h-full w-full bg-[rgb(var(--background))]">
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <Image 
          src="/images/logo.png" 
          alt="StudyBuddy Logo" 
          width={240} 
          height={120} 
          priority 
        />
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[rgb(var(--foreground))]">StudyBuddy</h1>
          <p className="text-[rgb(var(--foreground))] opacity-80 mt-1 font-medium tracking-wide">
            learn &bull; plan &bull; focus
          </p>
        </div>
      </div>
    </div>
  )
}
