"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useApp } from "@/contexts/app-context"
import { useToast } from "@/hooks/use-toast"
import { ReceiptGenerator } from "@/components/receipt-generator"
import { ChevronLeft, ChevronRight, User, X, CheckCircle } from "lucide-react"

interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  patientName: string
  type: string
  status: "pending" | "confirmed" | "completed" | "cancelled"
  problem?: string
  consultationFee: number
}

const timeSlots = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, "0")
  return `${hour}:00`
})

export default function DoctorCalendarPage() {
  const { user, appointments, updateAppointmentStatus } = useApp()
  const { toast } = useToast()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [draggedEvent, setDraggedEvent] = useState<CalendarEvent | null>(null)
  const [showReceiptGenerator, setShowReceiptGenerator] = useState<CalendarEvent | null>(null)
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "completed">("all")

  // Convert appointments to calendar events
  const calendarEvents: CalendarEvent[] = appointments
    .filter((apt) => apt.doctorId === user?.id)
    .filter((apt) => filter === "all" || apt.status === filter)
    .map((apt) => ({
      id: apt.id,
      title: `${apt.patientName} - ${apt.type}`,
      start: new Date(`${apt.date} ${apt.time}`),
      end: new Date(`${apt.date} ${apt.time}`),
      patientName: apt.patientName,
      type: apt.type,
      status: apt.status,
      problem: apt.problem,
      consultationFee: apt.consultationFee,
    }))

  // Get events for current week
  const getWeekDates = (date: Date) => {
    const week = []
    const startDate = new Date(date)
    const day = startDate.getDay()
    const diff = startDate.getDate() - day + (day === 0 ? -6 : 1) // Adjust when day is Sunday
    startDate.setDate(diff)

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startDate)
      currentDate.setDate(startDate.getDate() + i)
      week.push(currentDate)
    }
    return week
  }

  const weekDates = getWeekDates(currentDate)

  const getEventsForDate = (date: Date) => {
    return calendarEvents.filter((event) => {
      const eventDate = new Date(event.start)
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      )
    })
  }

  const getEventsForTimeSlot = (date: Date, timeSlot: string) => {
    const events = getEventsForDate(date)
    return events.filter((event) => {
      const eventTime = event.start.toTimeString().slice(0, 5)
      return eventTime === timeSlot
    })
  }

  const handleDragStart = (event: CalendarEvent, e: React.DragEvent) => {
    setDraggedEvent(event)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDrop = (date: Date, timeSlot: string, e: React.DragEvent) => {
    e.preventDefault()
    if (!draggedEvent) return

    const newDateTime = new Date(date)
    const [hours, minutes] = timeSlot.split(":").map(Number)
    newDateTime.setHours(hours, minutes, 0, 0)

    // Update appointment in the system
    const updatedAppointments = appointments.map((apt) => {
      if (apt.id === draggedEvent.id) {
        return {
          ...apt,
          date: newDateTime.toISOString().split("T")[0],
          time: timeSlot,
        }
      }
      return apt
    })

    // Save to localStorage (in real app, this would be an API call)
    localStorage.setItem("appointments", JSON.stringify(updatedAppointments))

    toast({
      title: "Appointment rescheduled",
      description: `${draggedEvent.patientName}'s appointment has been moved to ${newDateTime.toLocaleDateString()} at ${timeSlot}`,
    })

    setDraggedEvent(null)
    // Force re-render by updating the page
    window.location.reload()
  }

  const handleStatusChange = (eventId: string, newStatus: "confirmed" | "cancelled" | "completed") => {
    updateAppointmentStatus(eventId, newStatus)
    toast({
      title: "Status updated",
      description: `Appointment status changed to ${newStatus}`,
    })
  }

  const navigateWeek = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + (direction === "next" ? 7 : -7))
    setCurrentDate(newDate)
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

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Appointment Calendar</h1>
          <p className="text-gray-600">Drag and drop appointments to reschedule</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Filter */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {["all", "pending", "confirmed", "completed"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status as typeof filter)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  filter === status ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Calendar Navigation */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => navigateWeek("prev")} className="bg-transparent">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h2 className="text-xl font-semibold">
                {weekDates[0].toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </h2>
              <Button variant="outline" onClick={() => navigateWeek("next")} className="bg-transparent">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Button onClick={() => setCurrentDate(new Date())} variant="outline" className="bg-transparent">
              Today
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Calendar Grid */}
          <div className="grid grid-cols-8 gap-1">
            {/* Header Row */}
            <div className="p-2 font-semibold text-center text-gray-600">Time</div>
            {weekDates.map((date, index) => (
              <div key={index} className="p-2 font-semibold text-center text-gray-600">
                <div>{date.toLocaleDateString("en-US", { weekday: "short" })}</div>
                <div className="text-lg">{date.getDate()}</div>
              </div>
            ))}

            {/* Time Slots */}
            {timeSlots.slice(8, 18).map((timeSlot) => (
              <React.Fragment key={timeSlot}>
                <div className="p-2 text-sm text-gray-500 border-r border-gray-200 text-center">{timeSlot}</div>
                {weekDates.map((date, dateIndex) => {
                  const events = getEventsForTimeSlot(date, timeSlot)
                  return (
                    <div
                      key={`${dateIndex}-${timeSlot}`}
                      className="min-h-[60px] border border-gray-100 p-1 relative"
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(date, timeSlot, e)}
                    >
                      {events.map((event) => (
                        <div
                          key={event.id}
                          draggable
                          onDragStart={(e) => handleDragStart(event, e)}
                          onClick={() => setSelectedEvent(event)}
                          className={`p-2 rounded-lg cursor-move hover:shadow-md transition-all duration-200 text-xs ${getStatusColor(
                            event.status,
                          )} border`}
                        >
                          <div className="font-semibold truncate">{event.patientName}</div>
                          <div className="text-xs opacity-75">{event.type}</div>
                        </div>
                      ))}
                    </div>
                  )
                })}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Appointment Details
                </CardTitle>
                <Button variant="ghost" onClick={() => setSelectedEvent(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900">Patient</h3>
                <p className="text-gray-600">{selectedEvent.patientName}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900">Type</h3>
                <p className="text-gray-600">{selectedEvent.type}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900">Date</h3>
                  <p className="text-gray-600">{selectedEvent.start.toLocaleDateString()}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Time</h3>
                  <p className="text-gray-600">
                    {selectedEvent.start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900">Status</h3>
                <Badge className={getStatusColor(selectedEvent.status)}>{selectedEvent.status.toUpperCase()}</Badge>
              </div>

              {selectedEvent.problem && (
                <div>
                  <h3 className="font-semibold text-gray-900">Problem</h3>
                  <p className="text-gray-600">{selectedEvent.problem}</p>
                </div>
              )}

              <div className="flex space-x-2">
                {selectedEvent.status === "pending" && (
                  <Button
                    size="sm"
                    onClick={() => handleStatusChange(selectedEvent.id, "confirmed")}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Confirm
                  </Button>
                )}

                {selectedEvent.status === "confirmed" && (
                  <Button
                    size="sm"
                    onClick={() => {
                      handleStatusChange(selectedEvent.id, "completed")
                      setShowReceiptGenerator(selectedEvent)
                      setSelectedEvent(null)
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Complete
                  </Button>
                )}

                {(selectedEvent.status === "pending" || selectedEvent.status === "confirmed") && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusChange(selectedEvent.id, "cancelled")}
                    className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Receipt Generator Modal */}
      {showReceiptGenerator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-white rounded-lg">
              <div className="p-4 border-b flex items-center justify-between">
                <h2 className="text-xl font-semibold">Complete Appointment</h2>
                <Button variant="ghost" onClick={() => setShowReceiptGenerator(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-4">
                <ReceiptGenerator
                  appointmentId={showReceiptGenerator.id}
                  patientName={showReceiptGenerator.patientName}
                  doctorName={user?.name || ""}
                  date={showReceiptGenerator.start.toISOString().split("T")[0]}
                  time={showReceiptGenerator.start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  consultationFee={showReceiptGenerator.consultationFee}
                  onReceiptGenerated={() => {
                    setShowReceiptGenerator(null)
                    toast({
                      title: "Receipt generated",
                      description: "The receipt has been sent to the patient.",
                    })
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="p-6">
          <h3 className="font-semibold text-gray-900 mb-2">How to use the calendar:</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>
              • <strong>Drag and drop</strong> appointments to reschedule them
            </li>
            <li>
              • <strong>Click</strong> on an appointment to view details and change status
            </li>
            <li>
              • <strong>Complete</strong> appointments to generate receipts for patients
            </li>
            <li>
              • Use the <strong>filter</strong> buttons to view specific appointment types
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
