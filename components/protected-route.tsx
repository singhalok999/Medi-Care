"use client"

import type React from "react"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { doctor, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !doctor) {
      router.push("/login")
    }
  }, [doctor, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!doctor) {
    return null
  }

  return <>{children}</>
}
