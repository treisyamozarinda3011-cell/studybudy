'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

type AuthMode = 'login' | 'register' | 'forgot_password'

export default function AuthPage() {
  const router = useRouter()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    
    // Simulate API calls if Supabase is not configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setTimeout(() => {
        setLoading(false)
        if (mode === 'login' || mode === 'register') {
          router.push('/profile')
        } else {
          setMessage({ type: 'success', text: 'Password reset link sent!' })
          setMode('login')
        }
      }, 1000)
      return
    }

    const supabase = createClient()

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage({ type: 'error', text: error.message })
      else window.location.href = '/profile'
    } else if (mode === 'register') {
      if (password !== confirmPassword) {
        setMessage({ type: 'error', text: "Passwords don't match" })
        setLoading(false)
        return
      }
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage({ type: 'error', text: error.message })
      else if (data?.session) {
        window.location.href = '/profile'
      } else {
        setMessage({ type: 'success', text: 'Akun berhasil dibuat! Silakan login.' })
        setMode('login')
      }
    } else if (mode === 'forgot_password') {
      const { error } = await supabase.auth.resetPasswordForEmail(email)
      if (error) setMessage({ type: 'error', text: error.message })
      else {
        setMessage({ type: 'success', text: 'Password reset link sent to your email.' })
        setMode('login')
      }
    }
    
    setLoading(false)
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center min-h-screen w-full bg-white md:bg-[#fafafa] p-4 md:p-8">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] md:shadow-xl md:border md:border-gray-100 p-6 md:p-10 flex flex-col items-center relative transition-all">
        {/* Back button if not in login mode */}
        {mode !== 'login' && (
          <button 
            onClick={() => setMode('login')}
            className="absolute top-6 left-6 text-[rgb(var(--foreground))] opacity-70 hover:opacity-100"
          >
            <ArrowLeft size={24} />
          </button>
        )}

      {/* Header / Logo */}
      <div className="flex flex-col items-center gap-2 mb-10 mt-2">
        <Image 
          src="/images/logo.png" 
          alt="StudyBuddy Logo" 
          width={180} 
          height={90} 
          priority 
        />
        <div className="text-center mt-2">
          <h1 className="text-2xl font-bold text-[rgb(var(--foreground))]">
            {mode === 'login' ? 'StudyBuddy' : mode === 'register' ? 'Create Account' : 'Reset Password'}
          </h1>
          <p className="text-[rgb(var(--foreground))] opacity-80 text-xs mt-1 tracking-widest font-medium">
            {mode === 'login' ? 'learn • plan • focus' : mode === 'register' ? 'Join StudyBuddy today' : 'Enter your email to reset'}
          </p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`w-full max-w-sm mb-4 p-3 rounded-xl text-sm font-medium ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>
          {message.text}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-[rgb(var(--foreground))] ml-1">
            Email Address
          </label>
          <div className="relative flex items-center">
            <Mail className="absolute left-4 text-[rgb(var(--primary))] opacity-80" size={20} />
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="buddy@example.com"
              className="w-full bg-white text-[rgb(var(--foreground))] rounded-full py-4 pl-12 pr-4 border border-[rgb(var(--primary))] outline-none placeholder:opacity-50 transition-shadow focus:ring-2 focus:ring-[rgb(var(--primary))] focus:ring-opacity-50"
              required
            />
          </div>
        </div>

        {mode !== 'forgot_password' && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-[rgb(var(--foreground))] ml-1">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 text-[rgb(var(--primary))] opacity-80" size={20} />
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white text-[rgb(var(--foreground))] rounded-full py-4 pl-12 pr-12 border border-[rgb(var(--primary))] outline-none placeholder:opacity-50 transition-shadow focus:ring-2 focus:ring-[rgb(var(--primary))] focus:ring-opacity-50"
                required
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-[rgb(var(--foreground))] opacity-40 hover:opacity-80 transition-opacity"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            
            {mode === 'login' && (
              <div className="flex justify-end mt-1">
                <button 
                  type="button"
                  onClick={() => setMode('forgot_password')}
                  className="text-sm font-bold text-[#466995] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'register' && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-[rgb(var(--foreground))] ml-1">
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 text-[rgb(var(--primary))] opacity-80" size={20} />
              <input 
                type={showPassword ? "text" : "password"} 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white text-[rgb(var(--foreground))] rounded-full py-4 pl-12 pr-12 border border-[rgb(var(--primary))] outline-none placeholder:opacity-50 transition-shadow focus:ring-2 focus:ring-[rgb(var(--primary))] focus:ring-opacity-50"
                required
              />
            </div>
          </div>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="mt-4 w-full bg-[rgb(var(--primary))] hover:brightness-95 text-white font-bold text-lg rounded-full py-4 transition-all active:scale-95 disabled:opacity-70 disabled:active:scale-100"
        >
          {loading ? 'Processing...' : mode === 'login' ? 'Login' : mode === 'register' ? 'Create Account' : 'Reset Password'}
        </button>

        {mode === 'login' && (
          <div className="text-center mt-2">
            <p className="text-sm text-[rgb(var(--foreground))] opacity-80 font-medium">
              Don't have an account?{' '}
              <button 
                type="button"
                onClick={() => setMode('register')}
                className="text-[rgb(var(--primary))] font-bold hover:underline opacity-100"
              >
                Sign Up
              </button>
            </p>
          </div>
        )}
      </form>
      </div>
    </div>
  )
}
