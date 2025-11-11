"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useApp } from "@/contexts/app-context"
import { useRouter, useSearchParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, CheckCircle } from "lucide-react"
import Link from "next/link"

const schema = yup.object({
  date: yup.string().required("Date is required"),
  time: yup.string().required("Time is required"),
  type: yup.string().required("Appointment type is required"),
  problem: yup.string().required("Please describe your problem"),
})

type FormData = yup.InferType<typeof schema>

const timeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
]

const appointmentTypes = ["Consultation", "Follow-up", "Check-up", "Emergency", "Second Opinion"]

export default function BookAppointmentPage() {
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const { user, doctors, bookAppointment } = useApp()
  const router = useRouter()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const doctorId = searchParams.get("doctorId")

  const doctor = doctors.find((d) => d.id === doctorId)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  })

  const watchedValues = watch()

  if (!doctor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-8">
            <p className="text-gray-600 mb-4">Doctor not found</p>
            <Link href="/patient/dashboard">
              <Button>Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    try {
      if (!user) return

      bookAppointment({
        patientId: user.id,
        doctorId: doctor.id,
        patientName: user.name,
        doctorName: doctor.name,
        date: data.date,
        time: data.time,
        status: "pending",
        type: data.type,
        problem: data.problem,
        consultationFee: doctor.consultationFee || 0,
      })

      toast({
        title: "Appointment booked successfully!",
        description: "Your appointment request has been sent to the doctor.",
      })

      setStep(4) // Success step
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const nextStep = () => setStep(step + 1)
  const prevStep = () => setStep(step - 1)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/patient/dashboard" className="inline-flex items-center text-blue-600 hover:text-blue-700">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center ${
                    step >= stepNumber ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {step > stepNumber ? <CheckCircle className="h-6 w-6" /> : stepNumber}
                </div>
                {stepNumber < 4 && (
                  <div className={`h-1 w-16 mx-2 ${step > stepNumber ? "bg-blue-600" : "bg-gray-200"}`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm">
            <span className={step >= 1 ? "text-blue-600" : "text-gray-500"}>Doctor</span>
            <span className={step >= 2 ? "text-blue-600" : "text-gray-500"}>Date & Time</span>
            <span className={step >= 3 ? "text-blue-600" : "text-gray-500"}>Details</span>
            <span className={step >= 4 ? "text-blue-600" : "text-gray-500"}>Confirmation</span>
          </div>
        </div>

        {/* Step 1: Doctor Info */}
        {step === 1 && (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Selected Doctor</CardTitle>
              <CardDescription>Review doctor information</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-start space-x-4">
                {doctor.avatar ? (
                  <img
                    src={doctor.avatar || "/placeholder.svg"}
                    alt={doctor.name}
                    className="h-20 w-20 rounded-xl object-cover"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                    <span className="text-white font-semibold text-xl">
                      {doctor.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">{doctor.name}</h3>
                  <p className="text-blue-600 font-medium">{doctor.specialization}</p>
                  <p className="text-gray-600">{doctor.qualification}</p>
                  <p className="text-gray-600">{doctor.hospital}</p>
                  <p className="text-lg font-bold text-green-600 mt-2">${doctor.consultationFee}</p>
                </div>
              </div>
              <div className="mt-6">
                <Button onClick={nextStep} className="w-full">
                  Continue
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Date & Time Selection */}
        {step === 2 && (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Select Date & Time</CardTitle>
              <CardDescription>Choose your preferred appointment slot</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="date">Select Date</Label>
                  <Input id="date" type="date" {...register("date")} min={new Date().toISOString().split("T")[0]} />
                  {errors.date && <p className="text-sm text-red-600">{errors.date.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Select Time</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {timeSlots.map((time) => (
                      <Button
                        key={time}
                        type="button"
                        variant={watchedValues.time === time ? "default" : "outline"}
                        onClick={() => setValue("time", time)}
                        className="h-12"
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                  {errors.time && <p className="text-sm text-red-600">{errors.time.message}</p>}
                </div>

                <div className="flex space-x-4">
                  <Button variant="outline" onClick={prevStep} className="flex-1 bg-transparent">
                    Back
                  </Button>
                  <Button onClick={nextStep} disabled={!watchedValues.date || !watchedValues.time} className="flex-1">
                    Continue
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Appointment Details */}
        {step === 3 && (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Appointment Details</CardTitle>
              <CardDescription>Provide additional information</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="type">Appointment Type</Label>
                  <Select onValueChange={(value) => setValue("type", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select appointment type" />
                    </SelectTrigger>
                    <SelectContent>
                      {appointmentTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.type && <p className="text-sm text-red-600">{errors.type.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="problem">Describe your problem</Label>
                  <Textarea
                    id="problem"
                    {...register("problem")}
                    placeholder="Please describe your symptoms or reason for visit..."
                    rows={4}
                  />
                  {errors.problem && <p className="text-sm text-red-600">{errors.problem.message}</p>}
                </div>

                <div className="flex space-x-4">
                  <Button type="button" variant="outline" onClick={prevStep} className="flex-1 bg-transparent">
                    Back
                  </Button>
                  <Button type="submit" disabled={isLoading} className="flex-1">
                    {isLoading ? "Booking..." : "Book Appointment"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <Card className="border-0 shadow-lg">
            <CardContent className="text-center p-8">
              <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Appointment Booked!</h2>
              <p className="text-gray-600 mb-6">
                Your appointment request has been sent to {doctor.name}. You will receive a confirmation once the doctor
                approves your request.
              </p>
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="text-left space-y-2">
                  <p>
                    <strong>Doctor:</strong> {doctor.name}
                  </p>
                  <p>
                    <strong>Date:</strong> {watchedValues.date}
                  </p>
                  <p>
                    <strong>Time:</strong> {watchedValues.time}
                  </p>
                  <p>
                    <strong>Type:</strong> {watchedValues.type}
                  </p>
                  <p>
                    <strong>Fee:</strong> ${doctor.consultationFee}
                  </p>
                </div>
              </div>
              <div className="flex space-x-4">
                <Link href="/patient/appointments" className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent">
                    View Appointments
                  </Button>
                </Link>
                <Link href="/patient/dashboard" className="flex-1">
                  <Button className="w-full">Back to Dashboard</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
