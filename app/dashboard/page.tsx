"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useApp } from "@/contexts/app-context"
import { Calendar, Clock, TrendingUp, Users } from "lucide-react"

export default function DashboardPage() {
  const { user } = useApp()

  const stats = [
    {
      title: "Today's Appointments",
      value: "8",
      description: "2 pending confirmations",
      icon: Calendar,
      color: "text-blue-600",
    },
    {
      title: "Total Patients",
      value: "247",
      description: "+12 this month",
      icon: Users,
      color: "text-green-600",
    },
    {
      title: "Hours This Week",
      value: "32",
      description: "4 hours remaining",
      icon: Clock,
      color: "text-orange-600",
    },
    {
      title: "Revenue This Month",
      value: "$12,450",
      description: "+15% from last month",
      icon: TrendingUp,
      color: "text-purple-600",
    },
  ]

  const recentAppointments = [
    {
      id: 1,
      patient: "Sarah Johnson",
      time: "9:00 AM",
      type: "Consultation",
      status: "confirmed",
    },
    {
      id: 2,
      patient: "Michael Chen",
      time: "10:30 AM",
      type: "Follow-up",
      status: "pending",
    },
    {
      id: 3,
      patient: "Emily Davis",
      time: "2:00 PM",
      type: "Check-up",
      status: "confirmed",
    },
    {
      id: 4,
      patient: "Robert Wilson",
      time: "3:30 PM",
      type: "Consultation",
      status: "confirmed",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name?.split(" ")[0]}!</h1>
        <p className="text-gray-600">{"Here's what's happening with your practice today."}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">{stat.title}</CardTitle>
              <div
                className={`h-10 w-10 rounded-xl bg-gradient-to-br ${
                  stat.color === "text-blue-600"
                    ? "from-blue-500 to-blue-600"
                    : stat.color === "text-green-600"
                      ? "from-green-500 to-green-600"
                      : stat.color === "text-orange-600"
                        ? "from-orange-500 to-orange-600"
                        : "from-purple-500 to-purple-600"
                } flex items-center justify-center`}
              >
                <stat.icon className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <p className="text-sm text-gray-500">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Appointments */}
      <Card className="border-0 shadow-lg bg-white">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold text-gray-900">Today's Appointments</CardTitle>
          <CardDescription className="text-gray-600">Your scheduled appointments for today</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-6 border border-gray-100 rounded-xl hover:shadow-md transition-all duration-200 bg-gray-50/50"
              >
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">
                      {appointment.patient
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{appointment.patient}</p>
                    <p className="text-sm text-gray-500">{appointment.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{appointment.time}</p>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      appointment.status === "confirmed"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {appointment.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
