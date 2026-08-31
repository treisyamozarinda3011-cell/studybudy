'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Theme = 'pink' | 'blue'
type Gender = 'female' | 'male'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  gender: Gender
  setGender: (gender: Gender) => void
  name: string
  setName: (name: string) => void
  subtitle: string
  setSubtitle: (subtitle: string) => void
  customPhoto: string | null
  setCustomPhoto: (photo: string | null) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('pink')
  const [gender, setGender] = useState<Gender>('female')
  const [name, setName] = useState('New User')
  const [subtitle, setSubtitle] = useState('Status belum diatur')
  const [customPhoto, setCustomPhoto] = useState<string | null>(null)
  
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('studybuddy-theme') as Theme
    const savedGender = localStorage.getItem('studybuddy-gender') as Gender
    const savedName = localStorage.getItem('studybuddy-name')
    const savedSubtitle = localStorage.getItem('studybuddy-subtitle')
    const savedPhoto = localStorage.getItem('studybuddy-photo')
    
    if (savedTheme) setTheme(savedTheme)
    if (savedGender) setGender(savedGender)
    if (savedName) setName(savedName)
    if (savedSubtitle) setSubtitle(savedSubtitle)
    if (savedPhoto) setCustomPhoto(savedPhoto)
    
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('studybuddy-theme', theme)
      localStorage.setItem('studybuddy-gender', gender)
      localStorage.setItem('studybuddy-name', name)
      localStorage.setItem('studybuddy-subtitle', subtitle)
      if (customPhoto) {
        localStorage.setItem('studybuddy-photo', customPhoto)
      } else {
        localStorage.removeItem('studybuddy-photo')
      }
    }
  }, [theme, gender, name, subtitle, customPhoto, mounted])

  useEffect(() => {
    if (mounted) {
      document.body.className = `theme-${theme} gender-${gender}`
    }
  }, [theme, gender, mounted])

  if (!mounted) {
    return <div className="min-h-screen bg-pink-50" />
  }

  return (
    <ThemeContext.Provider value={{ 
      theme, setTheme, 
      gender, setGender,
      name, setName,
      subtitle, setSubtitle,
      customPhoto, setCustomPhoto
    }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
