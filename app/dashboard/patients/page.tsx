"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, User, Phone, Mail, Calendar, FileText } from "lucide-react"
import { useApp } from "@/contexts/app-context"

interface Patient {
  id: string
  name: string
  email: string
  phone: string
  dateOfBirth: string
  lastVisit: string
  condition: string
  status: "active" | "inactive"
  totalVisits: number
}

const mockPatients: Patient[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    phone: "+1 (555) 123-4567",
    dateOfBirth: "1985-03-15",
    lastVisit: "2024-01-10",
    condition: "Hypertension",
    status: "active",
    totalVisits: 12,
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "m.chen@email.com",
    phone: "+1 (555) 234-5678",
    dateOfBirth: "1978-07-22",
    lastVisit: "2024-01-08",
    condition: "Diabetes Type 2",
    status: "active",
    totalVisits: 8,
  },
  {
    id: "3",
    name: "Emily Davis",
    email: "emily.davis@email.com",
    phone: "+1 (555) 345-6789",
    dateOfBirth: "1992-11-03",
    lastVisit: "2023-12-20",
    condition: "Asthma",
    status: "active",
    totalVisits: 5,
  },
  {
    id: "4",
    name: "Robert Wilson",
    email: "r.wilson@email.com",
    phone: "+1 (555) 456-7890",
    dateOfBirth: "1965-09-18",
    lastVisit: "2023-11-15",
    condition: "Arthritis",
    status: "inactive",
    totalVisits: 15,
  },
  {
    id: "5",
    name: "Lisa Anderson",
    email: "lisa.a@email.com",
    phone: "+1 (555) 567-8901",
    dateOfBirth: "1988-05-12",
    lastVisit: "2024-01-12",
    condition: "Migraine",
    status: "active",
    totalVisits: 7,
  },
]

export default function PatientsPage() {
  const { appData } = useApp()
  const [patients] = useState<Patient[]>(mockPatients)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all")

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || patient.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-600">Manage your patient records and information</p>
        </div>
        <Button>Add New Patient</Button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search patients by name or email..."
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
          <Card key={patient.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{patient.name}</CardTitle>
                    <CardDescription>
                      Age {calculateAge(patient.dateOfBirth)} • {patient.totalVisits} visits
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
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Mail className="h-4 w-4" />
                <span className="truncate">{patient.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Phone className="h-4 w-4" />
                <span>{patient.phone}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>Last visit: {new Date(patient.lastVisit).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <FileText className="h-4 w-4" />
                <span>{patient.condition}</span>
              </div>
              <div className="pt-3 flex space-x-2">
                <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                  View Records
                </Button>
                <Button size="sm" className="flex-1">
                  Schedule
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPatients.length === 0 && (
        <Card>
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
