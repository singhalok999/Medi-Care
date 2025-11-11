import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    // Mock signup - in real app, you'd save to database
    const newDoctor = {
      id: Math.random().toString(36).substr(2, 9),
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      specialization: data.specialization,
      licenseNumber: data.licenseNumber,
      phone: data.phone,
      experience: data.experience,
      profileComplete: false,
    }

    return NextResponse.json({
      success: true,
      doctor: newDoctor,
      token: "mock-jwt-token",
    })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 })
  }
}
