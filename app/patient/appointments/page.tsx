"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User, Phone, MessageCircle, X, RotateCcw } from "lucide-react"
import { useApp } from "@/contexts/app-context"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

export default function PatientAppointmentsPage() {
  const { user, appointments, updateAppointmentStatus } = useApp()
  const { toast } = useToast()
  const [filter, setFilter] = useState<"all" | "upcoming" | "completed" | "cancelled">("all")

  // Get appointments for this patient
  const patientAppointments = appointments.filter((apt) => apt.patientId === user?.id)

  // Filter appointments based on selected filter
  const filteredAppointments = patientAppointments.filter((appointment) => {
    if (filter === "all") return true
    if (filter === "upcoming") return appointment.status === "pending" || appointment.status === "confirmed"
    if (filter === "completed") return appointment.status === "completed"
    if (filter === "cancelled") return appointment.status === "cancelled"
    return true
  })

  const handleCancelAppointment = (appointmentId: string) => {
    updateAppointmentStatus(appointmentId, "cancelled")
    toast({
      title: "Appointment Cancelled",
      description: "Your appointment has been cancelled successfully.",
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 border-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "completed":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusCount = (status: string) => {
    if (status === "all") return patientAppointments.length
    if (status === "upcoming")
      return patientAppointments.filter((apt) => apt.status === "pending" || apt.status === "confirmed").length
    if (status === "completed") return patientAppointments.filter((apt) => apt.status === "completed").length
    if (status === "cancelled") return patientAppointments.filter((apt) => apt.status === "cancelled").length
    return 0
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
            <p className="text-gray-600">Manage your healthcare appointments</p>
          </div>
          <Link href="/patient/dashboard">
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
              Book New Appointment
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-700">Total</p>
                  <p className="text-2xl font-bold text-blue-800">{getStatusCount("all")}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-yellow-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-700">Upcoming</p>
                  <p className="text-2xl font-bold text-yellow-800">{getStatusCount("upcoming")}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700">Completed</p>
                  <p className="text-2xl font-bold text-green-800">{getStatusCount("completed")}</p>
                </div>
                <User className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-red-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-700">Cancelled</p>
                  <p className="text-2xl font-bold text-red-800">{getStatusCount("cancelled")}</p>
                </div>
                <X className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-1 bg-white p-1 rounded-lg w-fit shadow-lg">
          {["all", "upcoming", "completed", "cancelled"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status as typeof filter)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === status ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:text-blue-600"
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)} ({getStatusCount(status)})
            </button>
          ))}
        </div>

        {/* Appointments List */}
        <div className="space-y-4">
          {filteredAppointments.length > 0 ? (
            filteredAppointments
              .sort((a, b) => {
                // Sort by date and time (newest first)
                const dateA = new Date(`${a.date} ${a.time}`)
                const dateB = new Date(`${b.date} ${b.time}`)
                return dateB.getTime() - dateA.getTime()
              })
              .map((appointment) => (
                <Card
                  key={appointment.id}
                  className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-4">
                          <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-blue-400 to-blue-500 flex items-center justify-center shadow-lg">
                            <span className="text-white font-semibold text-lg">
                              {appointment.doctorName
                                .replace("Dr. ", "")
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-xl font-semibold text-gray-900">{appointment.doctorName}</h3>
                                <p className="text-blue-600 font-medium">{appointment.type}</p>
                              </div>
                              <Badge className={`${getStatusColor(appointment.status)} border`}>
                                {appointment.status.toUpperCase()}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <Calendar className="h-4 w-4 text-blue-500" />
                            <span className="font-medium">{new Date(appointment.date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <Clock className="h-4 w-4 text-green-500" />
                            <span className="font-medium">{appointment.time}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <span className="h-4 w-4 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                              #
                            </span>
                            <span className="font-medium">Token: {appointment.tokenNumber}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4 mb-4">
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <span className="text-green-600 font-semibold">Fee:</span>
                            <span className="font-bold text-green-700">${appointment.consultationFee}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <span className="text-gray-500">Booked:</span>
                            <span>{new Date(appointment.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        {appointment.problem && (
                          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <p className="text-sm text-gray-700">
                              <strong className="text-gray-900">Your Problem:</strong>
                            </p>
                            <p className="text-sm text-gray-700 mt-1">{appointment.problem}</p>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col space-y-2 ml-6">
                        {(appointment.status === "pending" || appointment.status === "confirmed") && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
                            >
                              <RotateCcw className="h-4 w-4 mr-1" />
                              Reschedule
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCancelAppointment(appointment.id)}
                              className="border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <X className="h-4 w-4 mr-1" />
                              Cancel
                            </Button>
                          </>
                        )}

                        {(appointment.status === "confirmed" || appointment.status === "completed") && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-green-200 text-green-600 hover:bg-green-50 bg-transparent"
                            >
                              <Phone className="h-4 w-4 mr-1" />
                              Call
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-purple-200 text-purple-600 hover:bg-purple-50 bg-transparent"
                            >
                              <MessageCircle className="h-4 w-4 mr-1" />
                              Message
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
          ) : (
            <Card className="border-0 shadow-lg bg-white">
              <CardContent className="text-center py-16">
                <div className="h-20 w-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-medium text-gray-900 mb-2">No appointments found</h3>
                <p className="text-gray-500 mb-6">
                  {filter === "all"
                    ? "You haven't booked any appointments yet. Start by finding a doctor and booking your first appointment."
                    : `No ${filter} appointments found. Try selecting a different filter.`}
                </p>
                {patientAppointments.length === 0 && (
                  <Link href="/patient/dashboard">
                    <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
                      Book Your First Appointment
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
