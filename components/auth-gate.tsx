'use client'

import React, { useState, useEffect } from 'react'
import { useApp } from '@/lib/context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Gamepad2, Lock, User, Phone, BookOpen, Award, Car } from 'lucide-react'
import { loginRequest, registerRequest, ApiError } from '@/lib/api'

type Mode = 'login' | 'register'

export const AuthGate = () => {
  const { login, updateGamepadStatus, gamepadConnected, gamepadStatus } = useApp()
  const [mode, setMode] = useState<Mode>('login')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ name?: string; phone?: string; password?: string }>({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [steeringStatus, setSteeringStatus] = useState('🔴 Disconnected (Plug in USB Steering Wheel)')

  // Reactive Gamepad API event listeners
  useEffect(() => {
    const handleConnect = (e: GamepadEvent) => {
      const statusText = `🟢 Connected: ${e.gamepad.id}`
      setSteeringStatus(statusText)
      updateGamepadStatus(true, statusText)
    }

    const handleDisconnect = () => {
      const statusText = '🔴 Disconnected (Plug in USB Steering Wheel)'
      setSteeringStatus(statusText)
      updateGamepadStatus(false, statusText)
    }

    window.addEventListener('gamepadconnected', handleConnect)
    window.addEventListener('gamepaddisconnected', handleDisconnect)

    return () => {
      window.removeEventListener('gamepadconnected', handleConnect)
      window.removeEventListener('gamepaddisconnected', handleDisconnect)
    }
  }, [updateGamepadStatus])

  const validateForm = () => {
    const newErrors: { name?: string; phone?: string; password?: string } = {}

    if (mode === 'register' && !fullName.trim()) {
      newErrors.name = 'Full Name is required'
    } else if (mode === 'register' && fullName.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters'
    }

    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required'
    } else if (!/^(\+?880|0)1[3-9]\d{8}$/.test(phone.trim())) {
      newErrors.phone = 'Enter a valid Bangladeshi phone number'
    }

    if (!password) {
      newErrors.password = 'Password is required'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setServerError('')

    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    try {
      const data =
        mode === 'register'
          ? await registerRequest(fullName.trim(), phone.trim(), password)
          : await loginRequest(phone.trim(), password)

      login({
        id: String(data.user.id),
        fullName: data.user.name,
        phone: data.user.phone,
        role: data.user.role,
        token: data.token,
        createdAt: Date.now(),
      })
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Could not reach the server. Is the backend running?')
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      handleSubmit(e as any)
    }
  }

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode)
    setErrors({})
    setServerError('')
  }

  return (
    <div className="min-h-screen bg-background flex items-stretch">
      {/* Left — Brand / hero panel (hidden on small screens) */}
      <div className="hidden lg:flex lg:w-[46%] relative overflow-hidden bg-gradient-to-br from-primary via-primary to-[#8a3a24] p-12 flex-col justify-between">
        {/* Decorative glows */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-black/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-black/20 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center backdrop-blur-sm">
              <Car className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">DriveSmart</span>
          </div>

          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-white/70 bg-white/10 border border-white/20 rounded-full px-3 py-1 mb-6">
            Driver Education Platform
          </span>
          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-4">
            Learn to drive with confidence.
          </h1>
          <p className="text-white/80 text-base leading-relaxed max-w-md">
            Master traffic laws, then get behind the wheel in our realistic 3D driving
            simulator before you ever step into a real car.
          </p>
        </div>

        {/* Feature highlights — simulator front and center */}
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-2xl px-5 py-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
              <Gamepad2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">3D Practice Simulator</p>
              <p className="text-white/70 text-xs">Train on realistic roads with steering wheel support</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-2xl px-5 py-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Structured Lessons</p>
              <p className="text-white/70 text-xs">Video-based modules covering every traffic rule</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-2xl px-5 py-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
              <Award className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Licensing-Style Test</p>
              <p className="text-white/70 text-xs">Prove your skills with a graded final exam</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right — Auth card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 relative">
        <div className="lg:hidden absolute inset-0 grid-bg pointer-events-none" />
        <div className="relative z-10 w-full max-w-md">
          {/* Mobile brand mark */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
              <Car className="w-6 h-6 text-primary" />
            </div>
            <span className="text-xl font-bold text-foreground tracking-tight">DriveSmart</span>
          </div>

          <div className="bg-card border border-border rounded-2xl p-8 shadow-xl">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-foreground">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h1>
              <p className="text-sm text-muted-foreground mt-2">
                {mode === 'login'
                  ? 'Sign in to continue your driving lessons'
                  : 'Start learning and practicing in minutes'}
              </p>
            </div>

            {/* Mode toggle */}
            <div className="grid grid-cols-2 gap-1 mb-6 bg-secondary/60 border border-border rounded-xl p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  mode === 'login' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  mode === 'register' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Register
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name Input - register only */}
              {mode === 'register' && (
                <div className="space-y-2">
                  <label htmlFor="fullName" className="block text-sm font-medium text-foreground">
                    <span className="inline-flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      Full Name
                    </span>
                  </label>
                  <div className="relative">
                    <Input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Enter your full name"
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
                      disabled={isLoading}
                    />
                  </div>
                  {errors.name && <p className="text-sm text-accent">{errors.name}</p>}
                </div>
              )}

              {/* Phone Input */}
              <div className="space-y-2">
                <label htmlFor="phone" className="block text-sm font-medium text-foreground">
                  <span className="inline-flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    Phone Number
                  </span>
                </label>
                <div className="relative">
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="01XXXXXXXXX"
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
                    disabled={isLoading}
                  />
                </div>
                {errors.phone && <p className="text-sm text-accent">{errors.phone}</p>}
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-foreground">
                  <span className="inline-flex items-center gap-2">
                    <Lock className="w-4 h-4 text-muted-foreground" />
                    Password
                  </span>
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="At least 6 characters"
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
                    disabled={isLoading}
                  />
                </div>
                {errors.password && <p className="text-sm text-accent">{errors.password}</p>}
              </div>

              {serverError && (
                <p className="text-sm text-accent text-center bg-accent/10 border border-accent/30 rounded-lg py-2 px-3">
                  {serverError}
                </p>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl transition-all duration-300 glow-cyan"
              >
                {isLoading
                  ? mode === 'register'
                    ? 'Creating Account...'
                    : 'Signing In...'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Sign In'}
              </Button>
            </form>

            {/* Divider */}
            <div className="my-6 border-t border-border"></div>

            {/* Gamepad Detection */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">Steering Wheel Status</label>
              <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-300 ${
                steeringStatus.startsWith('🟢')
                  ? 'bg-primary/10 border-primary/40'
                  : 'bg-secondary/40 border-border'
              }`}>
                <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  steeringStatus.startsWith('🟢')
                    ? 'bg-primary animate-pulse'
                    : 'bg-muted-foreground/40'
                }`}></div>
                <Gamepad2 className={`w-4 h-4 transition-colors duration-300 ${
                  steeringStatus.startsWith('🟢')
                    ? 'text-primary'
                    : 'text-muted-foreground'
                }`} />
                <span className={`text-xs transition-colors duration-300 ${
                  steeringStatus.startsWith('🟢')
                    ? 'text-primary font-semibold'
                    : 'text-muted-foreground'
                }`}>{steeringStatus}</span>
              </div>
              <p className="text-xs text-muted-foreground/70 px-1">Optional — connect a wheel or gamepad for hands-on simulator control</p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground text-center mt-6">DriveSmart · Driver Education Platform</p>
        </div>
      </div>
    </div>
  )
}
