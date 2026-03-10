"use client";

import { useState, useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, User, Mail, Phone, MapPin, Calendar, FileText, Save } from "lucide-react";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone must be at least 10 digits"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  address: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

type PatientData = {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string | null;
  address: string | null;
  medicalHistory: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [patient, setPatient] = useState<PatientData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    async function fetchPatientData() {
      if (!user) return;

      try {
        setLoading(true);
        const response = await fetch("/api/portal/profile");
        
        if (!response.ok) {
          throw new Error("Failed to fetch profile");
        }

        const data = await response.json();
        setPatient(data);
        
        reset({
          name: data.name,
          phone: data.phone,
          email: data.email || "",
          address: data.address || "",
        });
      } catch (error) {
        toast.error("Failed to load profile");
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading && user) {
      fetchPatientData();
    }
  }, [user, authLoading, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    if (!patient) return;

    startTransition(async () => {
      try {
        const response = await fetch("/api/portal/profile", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          throw new Error("Failed to update profile");
        }

        const updated = await response.json();
        setPatient(updated);
        reset(data);
        toast.success("Profile updated successfully");
      } catch (error) {
        toast.error("Failed to update profile");
        console.error(error);
      }
    });
  };

  if (authLoading || loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <p className="text-gray-500">Unable to load profile</p>
      </div>
    );
  }

  const userInitials = patient.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        <p className="mt-2 text-gray-600">Manage your personal information and view your medical history</p>
      </div>

      {/* Google Account Info */}
      {user && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="size-5" />
              Account Information
            </CardTitle>
            <CardDescription>Your Google account details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Avatar className="size-16">
                <AvatarImage src={user.user_metadata?.avatar_url} alt={user.user_metadata?.full_name} />
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{user.user_metadata?.full_name || user.email}</p>
                <p className="text-sm text-gray-600">{user.email}</p>
                <Badge variant="secondary" className="mt-2">
                  {user.user_metadata?.role || "patient"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personal Information Form */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Update your contact details and personal information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="size-4" />
                  Full Name *
                </Label>
                <Input
                  id="name"
                  {...register("name")}
                  placeholder="John Doe"
                  className={errors.name ? "border-red-500" : ""}
                />
                {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="size-4" />
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  {...register("phone")}
                  placeholder="+1234567890"
                  className={errors.phone ? "border-red-500" : ""}
                />
                {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="size-4" />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="john.doe@example.com"
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
              </div>

              {/* Age & Gender (Read-only) */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="size-4" />
                  Age & Gender
                </Label>
                <div className="flex gap-2">
                  <Input value={`${patient.age} years`} disabled className="flex-1" />
                  <Input value={patient.gender} disabled className="flex-1" />
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center gap-2">
                <MapPin className="size-4" />
                Address
              </Label>
              <Textarea
                id="address"
                {...register("address")}
                placeholder="123 Main St, City, State, ZIP"
                rows={3}
                className={errors.address ? "border-red-500" : ""}
              />
              {errors.address && <p className="text-sm text-red-500">{errors.address.message}</p>}
            </div>

            {/* Metadata */}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>Patient ID: {patient.id.slice(0, 8)}</span>
              <span>•</span>
              <span>
                Last updated: {new Date(patient.updatedAt).toLocaleDateString()}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => reset()}
                disabled={!isDirty || isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!isDirty || isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 size-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Medical History (Read-only) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5" />
            Medical History
          </CardTitle>
          <CardDescription>Your medical history is view-only. Contact your doctor to update.</CardDescription>
        </CardHeader>
        <CardContent>
          {patient.medicalHistory ? (
            <div className="rounded-md bg-gray-50 p-4">
              <p className="whitespace-pre-wrap text-sm text-gray-700">{patient.medicalHistory}</p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">No medical history recorded</p>
          )}
        </CardContent>
      </Card>

      <Separator className="my-8" />

      {/* Additional Info */}
      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-gray-500">Patient Since</p>
              <p className="mt-1 text-gray-900">
                {new Date(patient.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Account Status</p>
              <Badge variant="default" className="mt-1">
                Active
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
