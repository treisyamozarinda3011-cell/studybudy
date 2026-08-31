'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { Play, Pause, RotateCcw, BellOff } from 'lucide-react'
import { useTheme } from '@/components/ThemeProvider'
import { TopHeader } from '@/components/TopHeader'
import { BottomNav } from '@/components/BottomNav'
import { useData } from '@/components/DataProvider'

export default function FocusPage() {
  const { theme } = useTheme()
  const { addFocusSession } = useData()
  const isPink = theme === 'pink'

  const focusImage = isPink ? '/images/focus girl.png' : '/images/focus boy.png'
  const titleColor = isPink ? 'text-[#8c6769]' : 'text-[#496b99]'
  const btnColor = isPink ? 'bg-[#8c6769]' : 'bg-[#496b99]'
  const borderColor = isPink ? 'border-[#fbbac6]' : 'border-[#496b99]'
  
  // Timer State
  const [minutesInput, setMinutesInput] = useState(25)
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isActive, setIsActive] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isRinging, setIsRinging] = useState(false)

  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    let interval: NodeJS.Timeout

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1)
      }, 1000)
    } else if (isActive && timeLeft === 0) {
      setIsActive(false)
      setIsRinging(true)
      if (!isMuted && audioRef.current) {
        audioRef.current.play().catch(e => console.log('Audio play failed', e))
      }
    }

    return () => clearInterval(interval)
  }, [isActive, timeLeft, isMuted])

  const toggleTimer = () => {
    if (timeLeft === 0 || isRinging) {
      setTimeLeft(minutesInput * 60)
      setIsRinging(false)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
    }
    setIsActive(!isActive)
  }

  const stopAlarm = () => {
    setIsRinging(false)
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    // Add stats to global context
    addFocusSession(minutesInput)
    // Reset timer for next session
    setTimeLeft(minutesInput * 60)
  }

  const resetTimer = () => {
    setIsActive(false)
    setIsRinging(false)
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setTimeLeft(minutesInput * 60)
  }

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value) || 0
    setMinutesInput(val)
    if (!isActive) {
      setTimeLeft(val * 60)
    }
  }

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600).toString().padStart(2, '0')
    const mins = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0')
    const secs = (seconds % 60).toString().padStart(2, '0')
    return `${hrs}:${mins}:${secs}`
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-[#fafafa] relative pb-20 overflow-y-auto overflow-x-hidden">
      <TopHeader />

      <div className="px-6 mt-6 flex flex-col gap-6 relative">
        
        {/* Timer Image with Overlay */}
        <div className="relative w-full max-w-[280px] aspect-square mx-auto mt-2">
          <Image src={`${focusImage}?v=2`} alt="Timer Cat" fill className="object-contain" priority unoptimized />
          
          {/* Digital Screen Overlay - Perfectly centered on the blank screen */}
          <div className="absolute top-[38%] left-[17%] w-[66%] h-[22%] bg-transparent flex items-center justify-center">
            <span className="text-[28px] sm:text-[32px] font-black tracking-widest text-[#333333]" style={{ fontFamily: 'monospace' }}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-6 mt-2">
          
          <div className={`flex items-center gap-4 bg-white px-6 py-4 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 w-full max-w-[280px] justify-between transition-opacity ${isRinging ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
            <span className="text-gray-500 font-bold text-sm">Set Timer (Minutes)</span>
            <input 
              type="number" 
              value={minutesInput}
              onChange={handleInput}
              disabled={isActive || isRinging}
              className={`w-16 text-center text-xl font-black ${titleColor} outline-none border-b-2 ${borderColor} bg-transparent py-1`}
              min="1"
              max="120"
            />
          </div>

          <div className="flex gap-4 w-full max-w-[280px]">
            {isRinging ? (
              <button 
                onClick={stopAlarm}
                className="w-full py-4 rounded-3xl bg-red-500 text-white flex items-center justify-center gap-2 font-bold shadow-lg hover:bg-red-600 active:scale-95 transition-all text-lg animate-pulse"
              >
                <BellOff size={24} fill="currentColor" />
                Matikan Alarm
              </button>
            ) : (
              <>
                <button 
                  onClick={resetTimer}
                  className="w-16 h-16 rounded-3xl bg-white border-2 border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50 active:scale-95 transition-all shadow-sm"
                >
                  <RotateCcw size={24} strokeWidth={2.5} />
                </button>
                <button 
                  onClick={toggleTimer}
                  className={`flex-1 rounded-3xl ${btnColor} text-white flex items-center justify-center gap-2 font-bold shadow-md hover:brightness-110 active:scale-95 transition-all text-lg`}
                >
                  {isActive ? (
                    <>
                      <Pause size={24} fill="currentColor" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play size={24} fill="currentColor" />
                      Start
                    </>
                  )}
                </button>
              </>
            )}
          </div>

        </div>

        {/* Extra padding to prevent bottom nav overlap */}
        <div className="h-24 w-full flex-shrink-0" />
      </div>

      {/* Audio element for alarm */}
      <audio ref={audioRef} src="/music/alarm.mp3" loop preload="auto" />

      <BottomNav />
    </div>
  )
}
