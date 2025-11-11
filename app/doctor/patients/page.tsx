"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, User, Phone, Mail, Calendar, FileText, MessageCircle, Eye } from "lucide-react"
import { useApp } from "@/contexts/app-context"

interface Patient {
  id: string
  name: string
  email: string
  phone: string
  age: number
  gender: string
  bloodGroup: string
  lastVisit: string
  condition: string
  status: "active" | "inactive"
  totalVisits: number
  allergies?: string[]
  emergencyContact?: string
}

const mockPatients: Patient[] = [
  {
    id: "patient1",
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "+1 (555) 123-4567",
    age: 30,
    gender: "Male",
    bloodGroup: "O+",
    lastVisit: "2024-01-18",
    condition: "Hypertension",
    status: "active",
    totalVisits: 8,
    allergies: ["Peanuts", "Shellfish"],
    emergencyContact: "+1 (555) 123-4568",
  },
  {
    id: "patient2",
    name: "Jane Smith",
    email: "jane.smith@email.com",
    phone: "+1 (555) 234-5678",
    age: 28,
    gender: "Female",
    bloodGroup: "A+",
    lastVisit: "2024-01-20",
    condition: "Diabetes Type 2",
    status: "active",
    totalVisits: 12,
    allergies: ["Latex"],
    emergencyContact: "+1 (555) 234-5679",
  },
  {
    id: "patient3",
    name: "Mike Johnson",
    email: "mike.j@email.com",
    phone: "+1 (555) 345-6789",
    age: 45,
    gender: "Male",
    bloodGroup: "B+",
    lastVisit: "2024-01-19",
    condition: "Cardiac Arrhythmia",
    status: "active",
    totalVisits: 15,
    allergies: [],
    emergencyContact: "+1 (555) 345-6790",
  },
  {
    id: "patient4",
    name: "Sarah Wilson",
    email: "sarah.w@email.com",
    phone: "+1 (555) 456-7890",
    age: 35,
    gender: "Female",
    bloodGroup: "AB-",
    lastVisit: "2024-01-15",
    condition: "Migraine",
    status: "inactive",
    totalVisits: 6,
    allergies: ["Aspirin"],
    emergencyContact: "+1 (555) 456-7891",
  },
]

export default function DoctorPatientsPage() {
  const { user } = useApp()
  const [patients] = useState<Patient[]>(mockPatients)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all")

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.condition.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || patient.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const calculateAge = (age: number) => age

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Patients</h1>
          <p className="text-gray-600">Manage your patient records and information</p>
        </div>
        <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
          Add New Patient
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-700">Total Patients</p>
                <p className="text-3xl font-bold text-blue-800">{patients.length}</p>
              </div>
              <User className="h-10 w-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-700">Active Patients</p>
                <p className="text-3xl font-bold text-green-800">
                  {patients.filter((p) => p.status === "active").length}
                </p>
              </div>
              <Calendar className="h-10 w-10 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-700">Total Visits</p>
                <p className="text-3xl font-bold text-purple-800">
                  {patients.reduce((sum, p) => sum + p.totalVisits, 0)}
                </p>
              </div>
              <FileText className="h-10 w-10 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-700">This Month</p>
                <p className="text-3xl font-bold text-orange-800">
                  {patients.filter((p) => new Date(p.lastVisit).getMonth() === new Date().getMonth()).length}
                </p>
              </div>
              <Calendar className="h-10 w-10 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search patients by name, email, or condition..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {["all", "active", "inactive"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status as typeof statusFilter)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                statusFilter === status ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Patients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.map((patient) => (
          <Card key={patient.id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg">
                    <span className="text-white font-semibold">
                      {patient.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                  <div>
                    <CardTitle className="text-lg">{patient.name}</CardTitle>
                    <CardDescription>
                      {patient.gender}, {patient.age} years • {patient.totalVisits} visits
                    </CardDescription>
                  </div>
                </div>
                <Badge
                  variant={patient.status === "active" ? "default" : "secondary"}
                  className={patient.status === "active" ? "bg-green-100 text-green-800" : ""}
                >
                  {patient.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Mail className="h-4 w-4" />
                  <span className="truncate">{patient.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Phone className="h-4 w-4" />
                  <span>{patient.phone}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2 text-gray-600">
                  <span className="font-medium">Blood:</span>
                  <span className="text-red-600 font-semibold">{patient.bloodGroup}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(patient.lastVisit).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>Condition:</strong> {patient.condition}
                </p>
                {patient.allergies && patient.allergies.length > 0 && (
                  <p className="text-sm text-red-600 mt-1">
                    <strong>Allergies:</strong> {patient.allergies.join(", ")}
                  </p>
                )}
              </div>

              <div className="flex space-x-2">
                <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                  <Eye className="h-4 w-4 mr-1" />
                  View Records
                </Button>
                <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                  <MessageCircle className="h-4 w-4 mr-1" />
                  Message
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPatients.length === 0 && (
        <Card className="border-0 shadow-lg">
          <CardContent className="text-center py-12">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No patients found</h3>
            <p className="text-gray-500">
              {searchTerm ? `No patients match "${searchTerm}"` : "You don't have any patients yet."}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
