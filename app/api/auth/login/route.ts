import { type NextRequest, NextResponse } from "next/server"

// Mock user data
const mockDoctor = {
  id: "1",
  email: "demo@doctor.com",
  firstName: "John",
  lastName: "Smith",
  specialization: "Cardiology",
  licenseNumber: "MD123456",
  phone: "+1 (555) 123-4567",
  experience: 10,
  profileComplete: true,
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Simple mock authentication
    if (email === "demo@doctor.com" && password === "password123") {
      return NextResponse.json({
        success: true,
        doctor: mockDoctor,
        token: "mock-jwt-token",
      })
    }

    return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 })
  }
}
