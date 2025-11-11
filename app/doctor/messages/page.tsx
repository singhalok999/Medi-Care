"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useApp } from "@/contexts/app-context"
import { useToast } from "@/hooks/use-toast"
import { Send, Search, Phone, Video, MoreVertical, Paperclip, Smile, MessageCircle, CheckCheck } from "lucide-react"

export default function DoctorMessagesPage() {
  const { user, messages, sendMessage, patients } = useApp()
  const { toast } = useToast()
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Get patients that have messaged this doctor
  const messagedPatients = patients.filter((patient) =>
    messages.some(
      (msg) =>
        (msg.senderId === patient.id && msg.receiverId === user?.id) ||
        (msg.senderId === user?.id && msg.receiverId === patient.id),
    ),
  )

  // Add mock patients for demo
  const mockPatients = [
    {
      id: "patient1",
      name: "John Doe",
      email: "john.doe@email.com",
      phone: "+1234567890",
      role: "patient" as const,
      age: 30,
      gender: "Male",
      avatar: "",
    },
    {
      id: "patient2",
      name: "Jane Smith",
      email: "jane.smith@email.com",
      phone: "+1234567891",
      role: "patient" as const,
      age: 28,
      gender: "Female",
      avatar: "",
    },
  ]

  const availablePatients = [...messagedPatients, ...mockPatients].filter(
    (patient, index, self) => index === self.findIndex((p) => p.id === patient.id),
  )

  // Filter patients based on search
  const filteredPatients = availablePatients.filter((patient) =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Get messages for selected patient
  const chatMessages = messages
    .filter(
      (msg) =>
        selectedPatient &&
        ((msg.senderId === user?.id && msg.receiverId === selectedPatient) ||
          (msg.senderId === selectedPatient && msg.receiverId === user?.id)),
    )
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  const selectedPatientInfo = availablePatients.find((patient) => patient.id === selectedPatient)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chatMessages])

  // Auto-select first patient if none selected
  useEffect(() => {
    if (!selectedPatient && filteredPatients.length > 0) {
      setSelectedPatient(filteredPatients[0].id)
    }
  }, [filteredPatients, selectedPatient])

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedPatient || !user) return

    sendMessage(selectedPatient, newMessage.trim())
    setNewMessage("")

    toast({
      title: "Message sent",
      description: `Your message has been sent to ${selectedPatientInfo?.name}`,
    })
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const getLastMessage = (patientId: string) => {
    const patientMessages = messages.filter(
      (msg) =>
        (msg.senderId === user?.id && msg.receiverId === patientId) ||
        (msg.senderId === patientId && msg.receiverId === user?.id),
    )
    return patientMessages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
  }

  const getUnreadCount = (patientId: string) => {
    return messages.filter((msg) => msg.senderId === patientId && msg.receiverId === user?.id && msg.status !== "read")
      .length
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    } else {
      return date.toLocaleDateString()
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-8">
      <div className="flex h-[calc(100vh-12rem)] bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Patients List Sidebar */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Patient Messages</h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Patients List */}
          <div className="flex-1 overflow-y-auto">
            {filteredPatients.length > 0 ? (
              <div className="space-y-1 p-2">
                {filteredPatients.map((patient) => {
                  const lastMessage = getLastMessage(patient.id)
                  const unreadCount = getUnreadCount(patient.id)
                  const isSelected = selectedPatient === patient.id

                  return (
                    <div
                      key={patient.id}
                      onClick={() => setSelectedPatient(patient.id)}
                      className={`p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? "bg-blue-100 border-2 border-blue-200"
                          : "hover:bg-gray-50 border-2 border-transparent"
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg">
                          <span className="text-white font-semibold">
                            {patient.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900 truncate">{patient.name}</h3>
                            {lastMessage && (
                              <span className="text-xs text-gray-500">{formatTime(lastMessage.timestamp)}</span>
                            )}
                          </div>
                          <p className="text-sm text-green-600 font-medium">Patient</p>
                          {lastMessage ? (
                            <div className="flex items-center justify-between mt-1">
                              <p className="text-sm text-gray-600 truncate">
                                {lastMessage.senderId === user?.id ? "You: " : ""}
                                {lastMessage.content}
                              </p>
                              {unreadCount > 0 && (
                                <Badge className="bg-blue-600 text-white text-xs px-2 py-1">{unreadCount}</Badge>
                              )}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500 mt-1">Start a conversation</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <MessageCircle className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No patients found</h3>
                <p className="text-gray-500">Try searching with different keywords</p>
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedPatientInfo ? (
            <>
              {/* Chat Header */}
              <div className="p-6 border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg">
                      <span className="text-white font-semibold">
                        {selectedPatientInfo.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">{selectedPatientInfo.name}</h2>
                      <p className="text-green-600 font-medium">Patient</p>
                      <p className="text-sm text-gray-500">
                        {selectedPatientInfo.age ? `${selectedPatientInfo.age} years old` : "Patient"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="outline" className="bg-transparent">
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" className="bg-transparent">
                      <Video className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" className="bg-transparent">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {chatMessages.length > 0 ? (
                  chatMessages.map((message) => {
                    const isFromDoctor = message.senderId === user?.id
                    return (
                      <div key={message.id} className={`flex ${isFromDoctor ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                            isFromDoctor ? "bg-blue-600 text-white" : "bg-white text-gray-900 border border-gray-200"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <div
                            className={`flex items-center justify-end mt-1 space-x-1 ${
                              isFromDoctor ? "text-blue-200" : "text-gray-500"
                            }`}
                          >
                            <span className="text-xs">{formatTime(message.timestamp)}</span>
                            {isFromDoctor && <CheckCheck className="h-3 w-3" />}
                          </div>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <MessageCircle className="h-16 w-16 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Start a conversation</h3>
                    <p className="text-gray-500">Send a message to {selectedPatientInfo.name}</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-6 border-t border-gray-200 bg-white">
                <div className="flex items-center space-x-4">
                  <Button size="sm" variant="outline" className="bg-transparent">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 relative">
                    <Input
                      placeholder={`Message ${selectedPatientInfo.name}...`}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="pr-12"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                    >
                      <Smile className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <MessageCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a patient to start messaging</h3>
                <p className="text-gray-500">Choose a patient from the list to begin your conversation</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
