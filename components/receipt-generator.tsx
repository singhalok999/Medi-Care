"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useApp } from "@/contexts/app-context"
import { useToast } from "@/hooks/use-toast"
import { Send, FileText, Calendar, User, DollarSign, Stethoscope } from "lucide-react"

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

interface ReceiptGeneratorProps {
  appointmentId: string
  patientName: string
  doctorName: string
  date: string
  time: string
  consultationFee: number
  onReceiptGenerated: (receipt: Receipt) => void
}

export function ReceiptGenerator({
  appointmentId,
  patientName,
  doctorName,
  date,
  time,
  consultationFee,
  onReceiptGenerated,
}: ReceiptGeneratorProps) {
  const { user } = useApp()
  const { toast } = useToast()
  const [isGenerating, setIsGenerating] = useState(false)
  const [receiptData, setReceiptData] = useState({
    diagnosis: "",
    treatment: "",
    medications: "",
    additionalCharges: 0,
    notes: "",
  })

  const totalAmount = consultationFee + receiptData.additionalCharges

  const handleInputChange = (field: string, value: string | number) => {
    setReceiptData((prev) => ({ ...prev, [field]: value }))
  }

  const generateReceipt = async () => {
    setIsGenerating(true)
    try {
      const receipt: Receipt = {
        id: Math.random().toString(36).substr(2, 9),
        appointmentId,
        patientName,
        doctorName,
        date,
        time,
        diagnosis: receiptData.diagnosis,
        treatment: receiptData.treatment,
        medications: receiptData.medications,
        consultationFee,
        additionalCharges: receiptData.additionalCharges,
        totalAmount,
        notes: receiptData.notes,
        createdAt: new Date().toISOString(),
      }

      // Save receipt to localStorage
      const existingReceipts = JSON.parse(localStorage.getItem("receipts") || "[]")
      const updatedReceipts = [...existingReceipts, receipt]
      localStorage.setItem("receipts", JSON.stringify(updatedReceipts))

      onReceiptGenerated(receipt)

      toast({
        title: "Receipt generated successfully!",
        description: "The receipt has been created and sent to the patient.",
      })

      // Reset form
      setReceiptData({
        diagnosis: "",
        treatment: "",
        medications: "",
        additionalCharges: 0,
        notes: "",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate receipt. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Generate Receipt
        </CardTitle>
        <CardDescription>Create a receipt for the completed appointment</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Appointment Details */}
        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
          <h3 className="font-semibold text-gray-900">Appointment Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-blue-500" />
              <span>Patient: {patientName}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Stethoscope className="h-4 w-4 text-green-500" />
              <span>Doctor: {doctorName}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-purple-500" />
              <span>Date: {new Date(date).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-orange-500" />
              <span>Time: {time}</span>
            </div>
          </div>
        </div>

        {/* Medical Details */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="diagnosis">Diagnosis</Label>
            <Textarea
              id="diagnosis"
              value={receiptData.diagnosis}
              onChange={(e) => handleInputChange("diagnosis", e.target.value)}
              placeholder="Enter the diagnosis..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="treatment">Treatment Provided</Label>
            <Textarea
              id="treatment"
              value={receiptData.treatment}
              onChange={(e) => handleInputChange("treatment", e.target.value)}
              placeholder="Describe the treatment provided..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="medications">Medications Prescribed</Label>
            <Textarea
              id="medications"
              value={receiptData.medications}
              onChange={(e) => handleInputChange("medications", e.target.value)}
              placeholder="List prescribed medications with dosage..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={receiptData.notes}
              onChange={(e) => handleInputChange("notes", e.target.value)}
              placeholder="Any additional notes or instructions..."
              rows={2}
            />
          </div>
        </div>

        {/* Billing Details */}
        <div className="bg-blue-50 p-4 rounded-lg space-y-3">
          <h3 className="font-semibold text-gray-900 flex items-center">
            <DollarSign className="h-4 w-4 mr-2" />
            Billing Details
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Consultation Fee:</span>
              <span className="font-semibold">${consultationFee}</span>
            </div>
            <div className="flex justify-between items-center">
              <Label htmlFor="additionalCharges">Additional Charges:</Label>
              <Input
                id="additionalCharges"
                type="number"
                value={receiptData.additionalCharges}
                onChange={(e) => handleInputChange("additionalCharges", Number.parseFloat(e.target.value) || 0)}
                className="w-24 text-right"
                min="0"
                step="0.01"
              />
            </div>
            <div className="border-t pt-2 flex justify-between text-lg font-bold">
              <span>Total Amount:</span>
              <span className="text-green-600">${totalAmount}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <Button
            onClick={generateReceipt}
            disabled={isGenerating || !receiptData.diagnosis.trim()}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generating...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Generate & Send Receipt
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
