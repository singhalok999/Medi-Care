"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useApp } from "@/contexts/app-context"
import { Download, Search, FileText, Calendar, User, DollarSign, Eye } from "lucide-react"

interface Receipt {
  id: string
  appointmentId: string
  patientName: string
  doctorName: string
  date: string
  time: string
  diagnosis: string
  treatment: string
  medications: string
  consultationFee: number
  additionalCharges: number
  totalAmount: number
  notes: string
  createdAt: string
}

export default function PatientReceiptsPage() {
  const { user } = useApp()
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null)

  useEffect(() => {
    // Load receipts from localStorage
    const savedReceipts = JSON.parse(localStorage.getItem("receipts") || "[]")
    // Filter receipts for current patient
    const patientReceipts = savedReceipts.filter((receipt: Receipt) => receipt.patientName === user?.name)
    setReceipts(patientReceipts)
  }, [user])

  const filteredReceipts = receipts.filter(
    (receipt) =>
      receipt.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receipt.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receipt.date.includes(searchTerm),
  )

  const downloadReceipt = (receipt: Receipt) => {
    const receiptContent = `
MEDICAL RECEIPT
================

Receipt ID: ${receipt.id}
Date: ${new Date(receipt.createdAt).toLocaleDateString()}

PATIENT INFORMATION
-------------------
Name: ${receipt.patientName}

DOCTOR INFORMATION
------------------
Name: ${receipt.doctorName}

APPOINTMENT DETAILS
-------------------
Date: ${new Date(receipt.date).toLocaleDateString()}
Time: ${receipt.time}

MEDICAL DETAILS
---------------
Diagnosis: ${receipt.diagnosis}
Treatment: ${receipt.treatment}
Medications: ${receipt.medications}

BILLING DETAILS
---------------
Consultation Fee: $${receipt.consultationFee}
Additional Charges: $${receipt.additionalCharges}
Total Amount: $${receipt.totalAmount}

NOTES
-----
${receipt.notes}

Generated on: ${new Date(receipt.createdAt).toLocaleString()}
    `

    const blob = new Blob([receiptContent], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `receipt-${receipt.id}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Medical Receipts</h1>
            <p className="text-gray-600">View and download your medical receipts</p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className="bg-blue-100 text-blue-800">{receipts.length} Receipts</Badge>
          </div>
        </div>

        {/* Search */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search receipts by doctor, diagnosis, or date..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Receipts List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredReceipts.length > 0 ? (
            filteredReceipts
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((receipt) => (
                <Card key={receipt.id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center">
                          <FileText className="h-5 w-5 mr-2 text-blue-500" />
                          Receipt #{receipt.id.slice(-6).toUpperCase()}
                        </CardTitle>
                        <CardDescription>
                          Generated on {new Date(receipt.createdAt).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <Badge className="bg-green-100 text-green-800">Paid</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Appointment Info */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-blue-500" />
                        <span className="font-medium">{receipt.doctorName}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-green-500" />
                        <span>{new Date(receipt.date).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Medical Details */}
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <strong>Diagnosis:</strong> {receipt.diagnosis}
                      </p>
                      {receipt.medications && (
                        <p className="text-sm text-gray-700 mt-1">
                          <strong>Medications:</strong> {receipt.medications}
                        </p>
                      )}
                    </div>

                    {/* Billing */}
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-700">Total Amount:</span>
                        <span className="text-lg font-bold text-green-600 flex items-center">
                          <DollarSign className="h-4 w-4" />
                          {receipt.totalAmount}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Consultation: ${receipt.consultationFee} + Additional: ${receipt.additionalCharges}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedReceipt(receipt)}
                        className="flex-1 bg-transparent"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => downloadReceipt(receipt)}
                        className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
          ) : (
            <div className="col-span-2">
              <Card className="border-0 shadow-lg">
                <CardContent className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No receipts found</h3>
                  <p className="text-gray-500">
                    {searchTerm ? `No receipts match "${searchTerm}"` : "You don't have any receipts yet."}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Receipt Detail Modal */}
        {selectedReceipt && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Receipt Details
                  </CardTitle>
                  <Button variant="ghost" onClick={() => setSelectedReceipt(null)}>
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">Patient Information</h3>
                    <p className="text-gray-600">{selectedReceipt.patientName}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Doctor Information</h3>
                    <p className="text-gray-600">{selectedReceipt.doctorName}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">Appointment Date</h3>
                    <p className="text-gray-600">{new Date(selectedReceipt.date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Time</h3>
                    <p className="text-gray-600">{selectedReceipt.time}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">Diagnosis</h3>
                  <p className="text-gray-600">{selectedReceipt.diagnosis}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">Treatment</h3>
                  <p className="text-gray-600">{selectedReceipt.treatment}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">Medications</h3>
                  <p className="text-gray-600">{selectedReceipt.medications}</p>
                </div>

                {selectedReceipt.notes && (
                  <div>
                    <h3 className="font-semibold text-gray-900">Notes</h3>
                    <p className="text-gray-600">{selectedReceipt.notes}</p>
                  </div>
                )}

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">Billing Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Consultation Fee:</span>
                      <span>${selectedReceipt.consultationFee}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Additional Charges:</span>
                      <span>${selectedReceipt.additionalCharges}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-bold text-lg">
                      <span>Total Amount:</span>
                      <span className="text-green-600">${selectedReceipt.totalAmount}</span>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button
                    onClick={() => downloadReceipt(selectedReceipt)}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Receipt
                  </Button>
                  <Button variant="outline" onClick={() => setSelectedReceipt(null)} className="flex-1 bg-transparent">
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
