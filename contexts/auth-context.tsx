"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"

interface Doctor {
  id: string
  email: string
  firstName: string
  lastName: string
  specialization: string
  licenseNumber: string
  phone: string
  experience: number
  profileComplete: boolean
}

interface AuthContextType {
  doctor: Doctor | null
  login: (email: string, password: string) => Promise<boolean>
  signup: (data: SignupData) => Promise<boolean>
  logout: () => void
  updateProfile: (data: Partial<Doctor>) => Promise<boolean>
  isLoading: boolean
}

interface SignupData {
  firstName: string
  lastName: string
  email: string
  password: string
  specialization: string
  licenseNumber: string
  phone: string
  experience: number
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in on mount
    const token = localStorage.getItem("doctor-token")
    if (token) {
      // Simulate API call to get doctor data
      const savedDoctor = localStorage.getItem("doctor-data")
      if (savedDoctor) {
        setDoctor(JSON.parse(savedDoctor))
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Simulate API call
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      if (response.ok) {
        const data = await response.json()
        setDoctor(data.doctor)
        localStorage.setItem("doctor-token", data.token)
        localStorage.setItem("doctor-data", JSON.stringify(data.doctor))
        return true
      }
      return false
    } catch (error) {
      return false
    }
  }

  const signup = async (data: SignupData): Promise<boolean> => {
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        const result = await response.json()
        setDoctor(result.doctor)
        localStorage.setItem("doctor-token", result.token)
        localStorage.setItem("doctor-data", JSON.stringify(result.doctor))
        return true
      }
      return false
    } catch (error) {
      return false
    }
  }

  const logout = () => {
    setDoctor(null)
    localStorage.removeItem("doctor-token")
    localStorage.removeItem("doctor-data")
  }

  const updateProfile = async (data: Partial<Doctor>): Promise<boolean> => {
    try {
      const response = await fetch("/api/doctor/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        const updatedDoctor = { ...doctor, ...data } as Doctor
        setDoctor(updatedDoctor)
        localStorage.setItem("doctor-data", JSON.stringify(updatedDoctor))
        return true
      }
      return false
    } catch (error) {
      return false
    }
  }

  return (
    <AuthContext.Provider value={{ doctor, login, signup, logout, updateProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
