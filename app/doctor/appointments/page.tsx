"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Phone, CheckCircle, X, MessageCircle } from "lucide-react"
import { useApp } from "@/contexts/app-context"
import { useToast } from "@/hooks/use-toast"

export default function DoctorAppointmentsPage() {
  const { user, appointments, updateAppointmentStatus } = useApp()
  const { toast } = useToast()
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "completed" | "cancelled">("all")

  // Get appointments for this doctor
  const doctorAppointments = appointments.filter((apt) => apt.doctorId === user?.id)

  // Filter appointments based on selected filter
  const filteredAppointments = doctorAppointments.filter(
    (appointment) => filter === "all" || appointment.status === filter,
  )

  const handleAppointmentAction = (appointmentId: string, action: "confirm" | "cancel" | "complete") => {
    let status: "confirmed" | "cancelled" | "completed"
    let message = ""

    switch (action) {
      case "confirm":
        status = "confirmed"
        message = "Appointment confirmed successfully!"
        break
      case "cancel":
        status = "cancelled"
        message = "Appointment cancelled successfully!"
        break
      case "complete":
        status = "completed"
        message = "Appointment marked as completed!"
        break
    }

    updateAppointmentStatus(appointmentId, status)
    toast({
      title: "Success",
      description: message,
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
    if (status === "all") return doctorAppointments.length
    return doctorAppointments.filter((apt) => apt.status === status).length
  }

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-600">Manage your patient appointments and schedule</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Total Appointments</p>
          <p className="text-2xl font-bold text-blue-600">{doctorAppointments.length}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-yellow-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-700">Pending</p>
                <p className="text-2xl font-bold text-yellow-800">{getStatusCount("pending")}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-700">Confirmed</p>
                <p className="text-2xl font-bold text-green-800">{getStatusCount("confirmed")}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-700">Completed</p>
                <p className="text-2xl font-bold text-blue-800">{getStatusCount("completed")}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-600" />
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
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        {["all", "pending", "confirmed", "completed", "cancelled"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status as typeof filter)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === status ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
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
              // Sort by date and time
              const dateA = new Date(`${a.date} ${a.time}`)
              const dateB = new Date(`${b.date} ${b.time}`)
              return dateB.getTime() - dateA.getTime()
            })
            .map((appointment) => (
              <Card key={appointment.id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-blue-400 to-blue-500 flex items-center justify-center shadow-lg">
                          <span className="text-white font-semibold text-lg">
                            {appointment.patientName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-xl font-semibold text-gray-900">{appointment.patientName}</h3>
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
                            <strong className="text-gray-900">Patient's Problem:</strong>
                          </p>
                          <p className="text-sm text-gray-700 mt-1">{appointment.problem}</p>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col space-y-2 ml-6">
                      {appointment.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleAppointmentAction(appointment.id, "confirm")}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Confirm
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAppointmentAction(appointment.id, "cancel")}
                            className="border-red-200 text-red-600 hover:bg-red-50"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Cancel
                          </Button>
                        </>
                      )}

                      {appointment.status === "confirmed" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleAppointmentAction(appointment.id, "complete")}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Complete
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-gray-200 text-gray-600 hover:bg-gray-50 bg-transparent"
                          >
                            <Phone className="h-4 w-4 mr-1" />
                            Call
                          </Button>
                        </>
                      )}

                      {(appointment.status === "confirmed" || appointment.status === "completed") && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
                        >
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Message
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
        ) : (
          <Card className="border-0 shadow-lg">
            <CardContent className="text-center py-16">
              <div className="h-20 w-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No appointments found</h3>
              <p className="text-gray-500 mb-6">
                {filter === "all"
                  ? "You don't have any appointments yet. Patients will be able to book appointments with you."
                  : `No ${filter} appointments found. Try selecting a different filter.`}
              </p>
              {doctorAppointments.length === 0 && (
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 max-w-md mx-auto">
                  <p className="text-sm text-blue-700">
                    <strong>Tip:</strong> Patients can book appointments with you from the patient dashboard. Make sure
                    your availability status is set to "Available" in your profile.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Actions */}
      {doctorAppointments.length > 0 && (
        <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>Manage your appointments efficiently</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant="outline"
                className="h-12 bg-white hover:bg-gray-50"
                onClick={() => {
                  const pendingCount = getStatusCount("pending")
                  if (pendingCount > 0) {
                    setFilter("pending")
                    toast({
                      title: "Showing pending appointments",
                      description: `You have ${pendingCount} pending appointment${pendingCount > 1 ? "s" : ""} to review.`,
                    })
                  } else {
                    toast({
                      title: "No pending appointments",
                      description: "All appointments have been reviewed.",
                    })
                  }
                }}
              >
                <Clock className="h-4 w-4 mr-2" />
                Review Pending ({getStatusCount("pending")})
              </Button>

              <Button
                variant="outline"
                className="h-12 bg-white hover:bg-gray-50"
                onClick={() => {
                  const todayAppointments = doctorAppointments.filter((apt) => {
                    const today = new Date().toDateString()
                    const aptDate = new Date(apt.date).toDateString()
                    return today === aptDate && apt.status === "confirmed"
                  })

                  toast({
                    title: "Today's Schedule",
                    description: `You have ${todayAppointments.length} confirmed appointment${todayAppointments.length !== 1 ? "s" : ""} today.`,
                  })
                }}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Today's Schedule
              </Button>

              <Button
                variant="outline"
                className="h-12 bg-white hover:bg-gray-50"
                onClick={() => {
                  const completedCount = getStatusCount("completed")
                  toast({
                    title: "Appointment History",
                    description: `You have completed ${completedCount} appointment${completedCount !== 1 ? "s" : ""} in total.`,
                  })
                  setFilter("completed")
                }}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                View History
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
