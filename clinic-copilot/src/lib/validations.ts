import { z } from "zod";

export const patientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.coerce.number().int().min(0).max(150, "Invalid age"),
  gender: z.enum(["Male", "Female", "Other"]),
  phone: z.string().min(10, "Phone must be at least 10 digits"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  address: z.string().optional(),
  medicalHistory: z.string().optional(),
});

export const visitSchema = z.object({
  patientId: z.string().uuid(),
  symptoms: z.string().min(3, "Please describe symptoms"),
  diagnosis: z.string().min(2, "Please enter a diagnosis"),
  prescription: z.string().min(2, "Please enter a prescription"),
  notes: z.string().optional(),
  vitals: z.object({
    bp: z.string().optional(),
    pulse: z.string().optional(),
    temp: z.string().optional(),
    weight: z.string().optional(),
  }).optional(),
  visitDate: z.coerce.date().optional(),
});

export const followUpSchema = z.object({
  patientId: z.string().uuid(),
  visitId: z.string().uuid().optional(),
  scheduledDate: z.coerce.date(),
  reason: z.string().min(2, "Please provide a reason"),
  status: z.enum(["scheduled", "completed", "overdue", "cancelled"]).default("scheduled"),
  notes: z.string().optional(),
});

export const reportSchema = z.object({
  patientId: z.string().uuid(),
  visitId: z.string().uuid().optional(),
  testName: z.string().min(2, "Test name required"),
  labName: z.string().optional(),
  expectedDate: z.coerce.date(),
  status: z.enum(["pending", "received", "reviewed"]).default("pending"),
  isAbnormal: z.boolean().default(false),
  notes: z.string().optional(),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
});

export const visitVitalsSchema = z.object({
  patientId: z.string().uuid("Invalid patient ID"),
  temperature: z.coerce.number().min(90, "Temperature too low").max(110, "Temperature too high").optional().nullable(),
  bloodPressure: z.string().regex(/^\d{2,3}\/\d{2,3}$/, "Format: 120/80").optional().nullable().or(z.literal("")),
  heartRate: z.coerce.number().int().min(30, "Heart rate too low").max(250, "Heart rate too high").optional().nullable(),
  spo2: z.coerce.number().int().min(50, "SpO2 too low").max(100, "SpO2 too high").optional().nullable(),
  weight: z.coerce.number().positive("Weight must be positive").max(500, "Weight too high").optional().nullable(),
  height: z.coerce.number().positive("Height must be positive").max(300, "Height too high").optional().nullable(),
  symptoms: z.string().optional().nullable(),
  visitDate: z.coerce.date().optional(),
});

export type PatientFormData = z.infer<typeof patientSchema>;
export type VisitFormData = z.infer<typeof visitSchema>;
export type FollowUpFormData = z.infer<typeof followUpSchema>;
export type ReportFormData = z.infer<typeof reportSchema>;
export type VisitVitalsInput = z.infer<typeof visitVitalsSchema>;
