"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { patientSchema, type PatientFormData } from "@/lib/validations";
import { createPatient, updatePatient } from "@/lib/actions/patients";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PatientFormProps {
  initialData?: PatientFormData & { id: string };
  onSuccess?: () => void;
}

export function PatientForm({ initialData, onSuccess }: PatientFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEditing = !!initialData;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema) as never,
    defaultValues: initialData
      ? {
          name: initialData.name,
          age: initialData.age,
          gender: initialData.gender,
          phone: initialData.phone,
          email: initialData.email || "",
          address: initialData.address || "",
          medicalHistory: initialData.medicalHistory || "",
        }
      : {
          name: "",
          age: 0,
          gender: "Male",
          phone: "",
          email: "",
          address: "",
          medicalHistory: "",
        },
  });

  const genderValue = watch("gender");

  const onSubmit = (data: PatientFormData) => {
    startTransition(async () => {
      try {
        if (isEditing && initialData) {
          await updatePatient(initialData.id, data);
          toast.success("Patient updated successfully");
        } else {
          await createPatient(data);
          toast.success("Patient created successfully");
          reset();
        }
        onSuccess?.();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong"
        );
      }
    });
  };

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>
          {isEditing ? "Edit Patient" : "Add New Patient"}
        </DialogTitle>
        <DialogDescription>
          {isEditing
            ? "Update patient information below."
            : "Fill in the patient details below to register a new patient."}
        </DialogDescription>
      </DialogHeader>

      <ScrollArea className="max-h-[60vh]">
        <form
          id="patient-form"
          onSubmit={handleSubmit(onSubmit)}
          className="grid gap-4 px-1"
        >
          <div className="grid gap-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              placeholder="Full name"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="age">Age *</Label>
              <Input
                id="age"
                type="number"
                placeholder="0"
                aria-invalid={!!errors.age}
                {...register("age")}
              />
              {errors.age && (
                <p className="text-xs text-destructive">
                  {errors.age.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="gender">Gender *</Label>
              <Select
                value={genderValue}
                onValueChange={(val) =>
                  setValue("gender", val as PatientFormData["gender"], {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id="gender" className="w-full">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              {errors.gender && (
                <p className="text-xs text-destructive">
                  {errors.gender.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input
              id="phone"
              placeholder="Phone number"
              aria-invalid={!!errors.phone}
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-xs text-destructive">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="email@example.com"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              placeholder="Patient address"
              {...register("address")}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="medicalHistory">Medical History</Label>
            <Textarea
              id="medicalHistory"
              placeholder="Any relevant medical history..."
              {...register("medicalHistory")}
            />
          </div>
        </form>
      </ScrollArea>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" form="patient-form" disabled={isPending}>
          {isPending && <Loader2 className="size-4 animate-spin" />}
          {isEditing ? "Save Changes" : "Add Patient"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
