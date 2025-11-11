"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useApp } from "@/contexts/app-context"
import { useToast } from "@/hooks/use-toast"
import { Send, Search, Phone, Video, MoreVertical, Paperclip, Smile, MessageCircle, CheckCheck } from "lucide-react"

interface ChatMessage {
  id: string
  senderId: string
  receiverId: string
  content: string
  timestamp: string
  type: "text" | "voice" | "file"
  status: "sent" | "delivered" | "read"
}

export default function PatientMessagesPage() {
  const { user, doctors, messages, sendMessage } = useApp()
  const { toast } = useToast()
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Get doctors that the patient has messaged or can message
  const availableDoctors = doctors.filter(
    (doctor) =>
      messages.some(
        (msg) =>
          (msg.senderId === user?.id && msg.receiverId === doctor.id) ||
          (msg.senderId === doctor.id && msg.receiverId === user?.id),
      ) || doctor.availability,
  )

  // Filter doctors based on search
  const filteredDoctors = availableDoctors.filter(
    (doctor) =>
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Get messages for selected doctor
  const chatMessages = messages
    .filter(
      (msg) =>
        selectedDoctor &&
        ((msg.senderId === user?.id && msg.receiverId === selectedDoctor) ||
          (msg.senderId === selectedDoctor && msg.receiverId === user?.id)),
    )
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  const selectedDoctorInfo = doctors.find((doc) => doc.id === selectedDoctor)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chatMessages])

  // Auto-select first doctor if none selected
  useEffect(() => {
    if (!selectedDoctor && filteredDoctors.length > 0) {
      setSelectedDoctor(filteredDoctors[0].id)
    }
  }, [filteredDoctors, selectedDoctor])

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedDoctor || !user) return

    sendMessage(selectedDoctor, newMessage.trim())
    setNewMessage("")

    toast({
      title: "Message sent",
      description: `Your message has been sent to ${selectedDoctorInfo?.name}`,
    })
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const getLastMessage = (doctorId: string) => {
    const doctorMessages = messages.filter(
      (msg) =>
        (msg.senderId === user?.id && msg.receiverId === doctorId) ||
        (msg.senderId === doctorId && msg.receiverId === user?.id),
    )
    return doctorMessages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
  }

  const getUnreadCount = (doctorId: string) => {
    return messages.filter((msg) => msg.senderId === doctorId && msg.receiverId === user?.id && msg.status !== "read")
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Doctors List Sidebar */}
          <div className="w-1/3 border-r border-gray-200 flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Messages</h1>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search doctors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Doctors List */}
            <div className="flex-1 overflow-y-auto">
              {filteredDoctors.length > 0 ? (
                <div className="space-y-1 p-2">
                  {filteredDoctors.map((doctor) => {
                    const lastMessage = getLastMessage(doctor.id)
                    const unreadCount = getUnreadCount(doctor.id)
                    const isSelected = selectedDoctor === doctor.id

                    return (
                      <div
                        key={doctor.id}
                        onClick={() => setSelectedDoctor(doctor.id)}
                        className={`p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                          isSelected
                            ? "bg-blue-100 border-2 border-blue-200"
                            : "hover:bg-gray-50 border-2 border-transparent"
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="relative">
                            {doctor.avatar ? (
                              <img
                                src={doctor.avatar || "/placeholder.svg"}
                                alt={doctor.name}
                                className="h-12 w-12 rounded-full object-cover"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                                <span className="text-white font-semibold">
                                  {doctor.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </span>
                              </div>
                            )}
                            {doctor.availability && (
                              <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-white"></div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h3 className="font-semibold text-gray-900 truncate">{doctor.name}</h3>
                              {lastMessage && (
                                <span className="text-xs text-gray-500">{formatTime(lastMessage.timestamp)}</span>
                              )}
                            </div>
                            <p className="text-sm text-blue-600 font-medium">{doctor.specialization}</p>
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
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No doctors found</h3>
                  <p className="text-gray-500">Try searching with different keywords</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col">
            {selectedDoctorInfo ? (
              <>
                {/* Chat Header */}
                <div className="p-6 border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        {selectedDoctorInfo.avatar ? (
                          <img
                            src={selectedDoctorInfo.avatar || "/placeholder.svg"}
                            alt={selectedDoctorInfo.name}
                            className="h-12 w-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                            <span className="text-white font-semibold">
                              {selectedDoctorInfo.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </span>
                          </div>
                        )}
                        {selectedDoctorInfo.availability && (
                          <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">{selectedDoctorInfo.name}</h2>
                        <p className="text-blue-600 font-medium">{selectedDoctorInfo.specialization}</p>
                        <p className="text-sm text-gray-500">
                          {selectedDoctorInfo.availability ? "Online" : "Offline"} • {selectedDoctorInfo.hospital}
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
                      const isFromUser = message.senderId === user?.id
                      return (
                        <div key={message.id} className={`flex ${isFromUser ? "justify-end" : "justify-start"}`}>
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                              isFromUser ? "bg-blue-600 text-white" : "bg-white text-gray-900 border border-gray-200"
                            }`}
                          >
                            <p className="text-sm">{message.content}</p>
                            <div
                              className={`flex items-center justify-end mt-1 space-x-1 ${
                                isFromUser ? "text-blue-200" : "text-gray-500"
                              }`}
                            >
                              <span className="text-xs">{formatTime(message.timestamp)}</span>
                              {isFromUser && <CheckCheck className="h-3 w-3" />}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <MessageCircle className="h-16 w-16 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Start a conversation</h3>
                      <p className="text-gray-500">Send a message to {selectedDoctorInfo.name}</p>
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
                        placeholder={`Message ${selectedDoctorInfo.name}...`}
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
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a doctor to start messaging</h3>
                  <p className="text-gray-500">Choose a doctor from the list to begin your conversation</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
