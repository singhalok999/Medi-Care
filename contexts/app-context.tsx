"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"

interface User {
  id: string
  name: string
  email: string
  phone: string
  role: "patient" | "doctor"
  avatar?: string
  // Patient specific
  age?: number
  gender?: string
  bloodGroup?: string
  allergies?: string[]
  emergencyContact?: string
  medicalHistory?: string
  currentMedications?: string
  address?: string
  // Doctor specific
  specialization?: string
  experience?: number
  qualification?: string
  consultationFee?: number
  hospital?: string
  rating?: number
  languages?: string[]
  availability?: boolean
  licenseNumber?: string
  bio?: string
  education?: string
  certifications?: string
}

interface Appointment {
  id: string
  patientId: string
  doctorId: string
  patientName: string
  doctorName: string
  date: string
  time: string
  status: "pending" | "confirmed" | "completed" | "cancelled" | "rescheduled"
  type: string
  problem?: string
  tokenNumber?: string
  consultationFee: number
  createdAt: string
}

interface Message {
  id: string
  senderId: string
  receiverId: string
  content: string
  timestamp: string
  type: "text" | "voice" | "file"
  status: "sent" | "delivered" | "read"
}

interface AppContextType {
  user: User | null
  appointments: Appointment[]
  messages: Message[]
  doctors: User[]
  patients: User[]
  login: (email: string, password: string, role: "patient" | "doctor") => Promise<boolean>
  signup: (userData: Partial<User>) => Promise<boolean>
  logout: () => void
  bookAppointment: (appointment: Omit<Appointment, "id" | "createdAt">) => void
  updateAppointmentStatus: (appointmentId: string, status: Appointment["status"]) => void
  sendMessage: (receiverId: string, content: string) => void
  updateProfile: (userData: Partial<User>) => Promise<boolean>
  isLoading: boolean
}

const AppContext = createContext<AppContextType | undefined>(undefined)

// Mock data
const mockDoctors: User[] = [
  {
    id: "doc1",
    name: "Dr. Sarah Johnson",
    email: "sarah@hospital.com",
    phone: "+1234567890",
    role: "doctor",
    specialization: "Cardiology",
    experience: 12,
    qualification: "MD, FACC",
    consultationFee: 150,
    hospital: "City General Hospital",
    rating: 4.8,
    languages: ["English", "Spanish"],
    availability: true,
    licenseNumber: "MD123456",
    avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face",
  },
  {
    id: "doc2",
    name: "Dr. Michael Chen",
    email: "michael@hospital.com",
    phone: "+1234567891",
    role: "doctor",
    specialization: "Neurology",
    experience: 15,
    qualification: "MD, PhD",
    consultationFee: 200,
    hospital: "Metro Medical Center",
    rating: 4.9,
    languages: ["English", "Mandarin"],
    availability: true,
    licenseNumber: "MD123457",
    avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face",
  },
  {
    id: "doc3",
    name: "Dr. Emily Davis",
    email: "emily@hospital.com",
    phone: "+1234567892",
    role: "doctor",
    specialization: "Pediatrics",
    experience: 8,
    qualification: "MD, FAAP",
    consultationFee: 120,
    hospital: "Children's Hospital",
    rating: 4.7,
    languages: ["English", "French"],
    availability: false,
    licenseNumber: "MD123458",
    avatar: "https://images.unsplash.com/photo-1594824804732-ca8db4394f0e?w=400&h=400&fit=crop&crop=face",
  },
  {
    id: "doc4",
    name: "Dr. Robert Wilson",
    email: "robert@hospital.com",
    phone: "+1234567893",
    role: "doctor",
    specialization: "Orthopedics",
    experience: 20,
    qualification: "MD, FAAOS",
    consultationFee: 180,
    hospital: "Sports Medicine Clinic",
    rating: 4.6,
    languages: ["English"],
    availability: true,
    licenseNumber: "MD123459",
    avatar: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop&crop=face",
  },
]

// Mock appointments for testing
const mockAppointments: Appointment[] = [
  {
    id: "apt1",
    patientId: "patient1",
    doctorId: "doc1",
    patientName: "John Doe",
    doctorName: "Dr. Sarah Johnson",
    date: "2024-01-20",
    time: "09:00",
    status: "pending",
    type: "Consultation",
    problem: "Chest pain and shortness of breath during exercise",
    tokenNumber: "T001",
    consultationFee: 150,
    createdAt: "2024-01-15T10:30:00Z",
  },
  {
    id: "apt2",
    patientId: "patient1",
    doctorId: "doc1",
    patientName: "John Doe",
    doctorName: "Dr. Sarah Johnson",
    date: "2024-01-20",
    time: "10:30",
    status: "confirmed",
    type: "Follow-up",
    problem: "Follow-up for hypertension medication adjustment",
    tokenNumber: "T002",
    consultationFee: 150,
    createdAt: "2024-01-14T14:20:00Z",
  },
  {
    id: "apt3",
    patientId: "patient1",
    doctorId: "doc2",
    patientName: "John Doe",
    doctorName: "Dr. Michael Chen",
    date: "2024-01-19",
    time: "14:00",
    status: "completed",
    type: "Check-up",
    problem: "Neurological assessment for headaches",
    tokenNumber: "T003",
    consultationFee: 200,
    createdAt: "2024-01-12T09:15:00Z",
  },
  {
    id: "apt4",
    patientId: "patient1",
    doctorId: "doc2", // This is for Dr. Michael Chen
    patientName: "John Doe",
    doctorName: "Dr. Michael Chen",
    date: "2025-08-05", // Set a future date for pending
    time: "11:00",
    status: "pending",
    type: "Consultation",
    problem: "Persistent cough and fatigue for two weeks.",
    tokenNumber: "T004",
    consultationFee: 200,
    createdAt: "2025-08-01T10:00:00Z",
  },
]

// Mock messages for testing
const mockMessages: Message[] = [
  {
    id: "msg1",
    senderId: "patient1",
    receiverId: "doc1",
    content: "Hello Dr. Johnson, I wanted to follow up on my recent appointment.",
    timestamp: "2024-01-18T10:30:00Z",
    type: "text",
    status: "read",
  },
  {
    id: "msg2",
    senderId: "doc1",
    receiverId: "patient1",
    content: "Hello John! Thank you for reaching out. How are you feeling after starting the new medication?",
    timestamp: "2024-01-18T10:45:00Z",
    type: "text",
    status: "read",
  },
  {
    id: "msg3",
    senderId: "patient1",
    receiverId: "doc1",
    content:
      "I'm feeling much better! The chest pain has reduced significantly. Should I continue with the same dosage?",
    timestamp: "2024-01-18T11:00:00Z",
    type: "text",
    status: "read",
  },
  {
    id: "msg4",
    senderId: "doc1",
    receiverId: "patient1",
    content:
      "That's great to hear! Yes, please continue with the same dosage for another week. Let me know if you experience any side effects.",
    timestamp: "2024-01-18T11:15:00Z",
    type: "text",
    status: "delivered",
  },
  {
    id: "msg5",
    senderId: "patient1",
    receiverId: "doc2",
    content: "Dr. Chen, thank you for the neurological assessment. The headaches have improved.",
    timestamp: "2024-01-19T15:30:00Z",
    type: "text",
    status: "read",
  },
  {
    id: "msg6",
    senderId: "doc2",
    receiverId: "patient1",
    content: "Excellent news! Continue with the prescribed treatment and let me know if the headaches return.",
    timestamp: "2024-01-19T16:00:00Z",
    type: "text",
    status: "sent",
  },
]

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [doctors] = useState<User[]>(mockDoctors)
  const [patients, setPatients] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load data from localStorage
    const savedUser = localStorage.getItem("user")
    const savedAppointments = localStorage.getItem("appointments")
    const savedMessages = localStorage.getItem("messages")
    const savedPatients = localStorage.getItem("patients")

    if (savedUser) setUser(JSON.parse(savedUser))
    if (savedAppointments) {
      setAppointments(JSON.parse(savedAppointments))
    } else {
      // Initialize with mock appointments for demo
      setAppointments(mockAppointments)
      localStorage.setItem("appointments", JSON.stringify(mockAppointments))
    }
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages))
    } else {
      // Initialize with mock messages for demo
      setMessages(mockMessages)
      localStorage.setItem("messages", JSON.stringify(mockMessages))
    }
    if (savedPatients) setPatients(JSON.parse(savedPatients))

    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string, role: "patient" | "doctor"): Promise<boolean> => {
    // Mock login logic
    if (role === "doctor") {
      const doctor = doctors.find((d) => d.email === email)
      if (doctor && password === "password123") {
        setUser(doctor)
        localStorage.setItem("user", JSON.stringify(doctor))
        return true
      }
    } else {
      // For patients, create a demo user or find existing
      if (email === "patient@demo.com" && password === "password123") {
        const demoPatient: User = {
          id: "patient1",
          name: "John Doe",
          email: "patient@demo.com",
          phone: "+1234567890",
          role: "patient",
          age: 30,
          gender: "Male",
          bloodGroup: "O+",
          allergies: ["Peanuts", "Shellfish"],
          emergencyContact: "+1234567899",
          medicalHistory: "No significant medical history",
          currentMedications: "None",
          address: "123 Main St, City, State 12345",
        }
        setUser(demoPatient)
        localStorage.setItem("user", JSON.stringify(demoPatient))
        return true
      }
    }
    return false
  }

  const signup = async (userData: Partial<User>): Promise<boolean> => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: userData.name || "",
      email: userData.email || "",
      phone: userData.phone || "",
      role: userData.role || "patient",
      ...userData,
    }

    setUser(newUser)
    localStorage.setItem("user", JSON.stringify(newUser))

    if (newUser.role === "patient") {
      const updatedPatients = [...patients, newUser]
      setPatients(updatedPatients)
      localStorage.setItem("patients", JSON.stringify(updatedPatients))
    }

    return true
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
  }

  const bookAppointment = (appointmentData: Omit<Appointment, "id" | "createdAt">) => {
    const newAppointment: Appointment = {
      ...appointmentData,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      tokenNumber: `T${Math.floor(Math.random() * 1000)
        .toString()
        .padStart(3, "0")}`,
    }

    const updatedAppointments = [...appointments, newAppointment]
    setAppointments(updatedAppointments)
    localStorage.setItem("appointments", JSON.stringify(updatedAppointments))
  }

  const updateAppointmentStatus = (appointmentId: string, status: Appointment["status"]) => {
    const updatedAppointments = appointments.map((apt) => (apt.id === appointmentId ? { ...apt, status } : apt))
    setAppointments(updatedAppointments)
    localStorage.setItem("appointments", JSON.stringify(updatedAppointments))
  }

  const sendMessage = (receiverId: string, content: string) => {
    if (!user) return

    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      receiverId,
      content,
      timestamp: new Date().toISOString(),
      type: "text",
      status: "sent",
    }

    const updatedMessages = [...messages, newMessage]
    setMessages(updatedMessages)
    localStorage.setItem("messages", JSON.stringify(updatedMessages))
  }

  const updateProfile = async (userData: Partial<User>): Promise<boolean> => {
    if (!user) return false

    const updatedUser = { ...user, ...userData }
    setUser(updatedUser)
    localStorage.setItem("user", JSON.stringify(updatedUser))
    return true
  }

  return (
    <AppContext.Provider
      value={{
        user,
        appointments,
        messages,
        doctors,
        patients,
        login,
        signup,
        logout,
        bookAppointment,
        updateAppointmentStatus,
        sendMessage,
        updateProfile,
        isLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
