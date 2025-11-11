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
import { useApp } from "@/contexts/app-context"
import { useRouter, useSearchParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { Stethoscope, Heart, ArrowLeft } from "lucide-react"

const patientSchema = yup.object({
  name: yup.string().required("Name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  phone: yup.string().required("Phone number is required"),
  age: yup.number().min(1, "Age must be valid").required("Age is required"),
  gender: yup.string().required("Gender is required"),
  role: yup.string().oneOf(["patient"]).required(),
})

const doctorSchema = yup.object({
  name: yup.string().required("Name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  phone: yup.string().required("Phone number is required"),
  specialization: yup.string().required("Specialization is required"),
  experience: yup.number().min(0, "Experience must be valid").required("Experience is required"),
  qualification: yup.string().required("Qualification is required"),
  hospital: yup.string().required("Hospital is required"),
  consultationFee: yup.number().min(0, "Fee must be valid").required("Consultation fee is required"),
  role: yup.string().oneOf(["doctor"]).required(),
})

type PatientFormData = yup.InferType<typeof patientSchema>
type DoctorFormData = yup.InferType<typeof doctorSchema>

const specializations = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Orthopedics",
  "Dermatology",
  "Psychiatry",
  "Oncology",
  "Radiology",
  "Emergency Medicine",
  "Family Medicine",
]

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false)
  const { signup } = useApp()
  const router = useRouter()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const defaultRole = (searchParams.get("role") as "patient" | "doctor") || "patient"
  const [role, setRole] = useState<"patient" | "doctor">(defaultRole)

  const schema = role === "patient" ? patientSchema : doctorSchema

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { role },
  })

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      const success = await signup(data)

      if (success) {
        toast({
          title: "Account created successfully!",
          description: "Welcome to MediCare. You can now access your dashboard.",
        })

        if (role === "doctor") {
          router.push("/doctor/dashboard")
        } else {
          router.push("/patient/dashboard")
        }
      } else {
        toast({
          title: "Signup failed",
          description: "Please check your information and try again.",
          variant: "destructive",
        })
      }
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-700">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
        </div>

        <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-8 pt-8">
            <div className="flex items-center justify-center mb-6">
              <div className="h-12 w-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <Stethoscope className="h-7 w-7 text-white" />
              </div>
              <span className="ml-3 text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                MediCare
              </span>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">Create Your Account</CardTitle>
            <CardDescription className="text-lg text-gray-600">Join our healthcare community</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Role Selection */}
            <div className="mb-6">
              <Label className="text-base font-medium">I am a</Label>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <Button
                  type="button"
                  variant={role === "patient" ? "default" : "outline"}
                  className="h-16 flex flex-col items-center justify-center"
                  onClick={() => {
                    setRole("patient")
                    setValue("role", "patient")
                  }}
                >
                  <Heart className="h-6 w-6 mb-1" />
                  Patient
                </Button>
                <Button
                  type="button"
                  variant={role === "doctor" ? "default" : "outline"}
                  className="h-16 flex flex-col items-center justify-center"
                  onClick={() => {
                    setRole("doctor")
                    setValue("role", "doctor")
                  }}
                >
                  <Stethoscope className="h-6 w-6 mb-1" />
                  Doctor
                </Button>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" {...register("name")} placeholder="Enter your full name" />
                  {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" {...register("email")} placeholder="Enter your email" />
                  {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" {...register("password")} placeholder="Create a password" />
                  {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" {...register("phone")} placeholder="Enter your phone number" />
                  {errors.phone && <p className="text-sm text-red-600">{errors.phone.message}</p>}
                </div>
              </div>

              {role === "patient" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      {...register("age", { valueAsNumber: true })}
                      placeholder="Enter your age"
                    />
                    {errors.age && <p className="text-sm text-red-600">{errors.age.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select onValueChange={(value) => setValue("gender", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.gender && <p className="text-sm text-red-600">{errors.gender.message}</p>}
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="specialization">Specialization</Label>
                      <Select onValueChange={(value) => setValue("specialization", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select specialization" />
                        </SelectTrigger>
                        <SelectContent>
                          {specializations.map((spec) => (
                            <SelectItem key={spec} value={spec}>
                              {spec}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.specialization && <p className="text-sm text-red-600">{errors.specialization.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="experience">Experience (Years)</Label>
                      <Input
                        id="experience"
                        type="number"
                        {...register("experience", { valueAsNumber: true })}
                        placeholder="Years of experience"
                      />
                      {errors.experience && <p className="text-sm text-red-600">{errors.experience.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="qualification">Qualification</Label>
                      <Input id="qualification" {...register("qualification")} placeholder="e.g., MBBS, MD" />
                      {errors.qualification && <p className="text-sm text-red-600">{errors.qualification.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospital">Hospital/Clinic</Label>
                      <Input id="hospital" {...register("hospital")} placeholder="Hospital or clinic name" />
                      {errors.hospital && <p className="text-sm text-red-600">{errors.hospital.message}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="consultationFee">Consultation Fee ($)</Label>
                    <Input
                      id="consultationFee"
                      type="number"
                      {...register("consultationFee", { valueAsNumber: true })}
                      placeholder="Consultation fee"
                    />
                    {errors.consultationFee && <p className="text-sm text-red-600">{errors.consultationFee.message}</p>}
                  </div>
                </>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Creating Account..." : "Create Account"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{" "}
                <Link href="/auth/login" className="text-blue-600 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
