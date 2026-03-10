import { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.visitVitals.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.report.deleteMany();
  await prisma.followUp.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.user.deleteMany();

  console.log("✅ Cleaned existing data");

  // Create demo users
  console.log("👤 Creating users...");

  // Doctor (Google OAuth only)
  const doctor = await prisma.user.create({
    data: {
      id: "demo-doctor-001",
      email: "doctor@clinic.com",
      name: "Dr. Sarah Johnson",
      role: "doctor",
    },
  });

  // Clinic Management (Username/Password)
  const managementPasswordHash = await bcrypt.hash("management123", 10);
  const management = await prisma.user.create({
    data: {
      id: "demo-mgmt-001",
      email: "management@clinic.com",
      name: "John Manager",
      role: "staff",
      username: "management",
      passwordHash: managementPasswordHash,
    },
  });

  console.log("✅ Created users:");
  console.log("  - Doctor: doctor@clinic.com (Google OAuth)");
  console.log("  - Management: username=management, password=management123");

  // Create patients
  console.log("👥 Creating patients...");
  
  // First patient - linked to a patient user account
  const demoPatient = await prisma.patient.create({
    data: {
      name: "Rajesh Kumar",
      patientUid: "CC-2026-00001",
      age: 45,
      gender: "Male",
      phone: "9876543210",
      email: "rajesh.kumar@email.com",
      address: "12, MG Road, Chennai",
      medicalHistory: "Type 2 Diabetes, Hypertension. On Metformin 500mg BD and Amlodipine 5mg OD.",
    },
  });

  // Patient User (Google OAuth only - links to patient record)
  const patientUser = await prisma.user.create({
    data: {
      id: "demo-patient-001",
      email: "rajesh.kumar@email.com",
      name: "Rajesh Kumar",
      role: "patient",
      patientId: demoPatient.id,
    },
  });

  console.log("  - Patient User: rajesh.kumar@email.com (Google OAuth) - linked to patient record");

  const patients = await Promise.all([
    Promise.resolve(demoPatient), // Include the first patient
    prisma.patient.create({
      data: {
        name: "Priya Sharma",
        patientUid: "CC-2026-00002",
        age: 32,
        gender: "Female",
        phone: "9876543211",
        email: "priya.sharma@email.com",
        address: "45, Anna Nagar, Chennai",
        medicalHistory: "Hypothyroidism. On Levothyroxine 50mcg.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Mohammed Farooq",
        patientUid: "CC-2026-00003",
        age: 58,
        gender: "Male",
        phone: "9876543212",
        email: "farooq.m@email.com",
        address: "78, T Nagar, Chennai",
        medicalHistory: "COPD, Ex-smoker (30 pack years). On Tiotropium inhaler.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Lakshmi Venkatesh",
        patientUid: "CC-2026-00004",
        age: 67,
        gender: "Female",
        phone: "9876543213",
        address: "23, Adyar, Chennai",
        medicalHistory: "Osteoarthritis both knees, Hypertension, Mild CKD (Stage 2).",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Arjun Patel",
        patientUid: "CC-2026-00005",
        age: 28,
        gender: "Male",
        phone: "9876543214",
        email: "arjun.patel@email.com",
        address: "56, Velachery, Chennai",
        medicalHistory: "No significant past history. Allergic to Penicillin.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Deepika Nair",
        patientUid: "CC-2026-00006",
        age: 41,
        gender: "Female",
        phone: "9876543215",
        email: "deepika.n@email.com",
        address: "89, Mylapore, Chennai",
        medicalHistory: "Migraine, GERD. On Pantoprazole 40mg OD.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Suresh Reddy",
        patientUid: "CC-2026-00007",
        age: 53,
        gender: "Male",
        phone: "9876543216",
        address: "34, Porur, Chennai",
        medicalHistory: "Coronary Artery Disease. Post PTCA (2023). On Aspirin, Clopidogrel, Atorvastatin.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Ananya Krishnan",
        patientUid: "CC-2026-00008",
        age: 25,
        gender: "Female",
        phone: "9876543217",
        email: "ananya.k@email.com",
        address: "67, Besant Nagar, Chennai",
        medicalHistory: "PCOS. On OCP.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Venkat Subramanian",
        patientUid: "CC-2026-00009",
        age: 72,
        gender: "Male",
        phone: "9876543218",
        address: "12, KK Nagar, Chennai",
        medicalHistory: "BPH, Type 2 Diabetes, Hypertension, Cataract (operated right eye 2024).",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Meera Iyer",
        patientUid: "CC-2026-00010",
        age: 36,
        gender: "Female",
        phone: "9876543219",
        email: "meera.iyer@email.com",
        address: "90, Nungambakkam, Chennai",
        medicalHistory: "Asthma (mild intermittent). PRN Salbutamol inhaler.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Ganesh Moorthy",
        patientUid: "CC-2026-00011",
        age: 49,
        gender: "Male",
        phone: "9876543220",
        address: "45, Chromepet, Chennai",
        medicalHistory: "Fatty liver, Dyslipidemia. On Atorvastatin 20mg.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Kavitha Rajan",
        patientUid: "CC-2026-00012",
        age: 55,
        gender: "Female",
        phone: "9876543221",
        email: "kavitha.r@email.com",
        address: "23, Alwarpet, Chennai",
        medicalHistory: "Rheumatoid Arthritis. On Methotrexate 15mg weekly, Folic acid.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Arun Shankar",
        patientUid: "CC-2026-00013",
        age: 34,
        gender: "Male",
        phone: "9876543222",
        email: "arun.s@email.com",
        address: "78, Guindy, Chennai",
        medicalHistory: "No significant history.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Shalini Devi",
        patientUid: "CC-2026-00014",
        age: 62,
        gender: "Female",
        phone: "9876543223",
        address: "56, Tambaram, Chennai",
        medicalHistory: "Type 2 Diabetes, Diabetic Retinopathy (NPDR), Hypertension.",
      },
    }),
    prisma.patient.create({
      data: {
        name: "Karthik Sundaram",
        patientUid: "CC-2026-00015",
        age: 38,
        gender: "Male",
        phone: "9876543224",
        email: "karthik.s@email.com",
        address: "34, ECR, Chennai",
        medicalHistory: "Anxiety disorder. On Escitalopram 10mg.",
      },
    }),
  ]);

  console.log(`✅ Created ${patients.length} patients`);

  // Create visits
  const now = new Date();
  const daysAgo = (days: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    return d;
  };
  const daysFromNow = (days: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    return d;
  };

  const visits = await Promise.all([
    // Today's visits
    prisma.visit.create({
      data: {
        patientId: patients[0].id,
        symptoms: "Increased thirst, frequent urination for 2 weeks. Feeling tired.",
        diagnosis: "Uncontrolled Type 2 Diabetes Mellitus",
        prescription: "Increase Metformin to 1000mg BD. Add Glimepiride 1mg OD before breakfast. Continue Amlodipine 5mg.",
        notes: "FBS was 210mg/dL last week. Need to check HbA1c. Patient reports poor diet compliance.",
        vitals: { bp: "140/90", pulse: "82", temp: "98.4", weight: "78" },
        visitDate: now,
        aiSummary: "## Clinical Visit Summary\n\n### Chief Complaint\nPatient presents with polyuria and polydipsia for 2 weeks with associated fatigue.\n\n### Examination Findings\n- **BP**: 140/90 mmHg (borderline high)\n- **Pulse**: 82 bpm (regular)\n- **Temperature**: 98.4°F (normal)\n- **Weight**: 78 kg\n\n### Diagnosis\n**Uncontrolled Type 2 Diabetes Mellitus** (ICD-10: E11.65)\n\n### Treatment Plan\n1. Metformin 1000mg BD (increased from 500mg)\n2. Glimepiride 1mg OD before breakfast (new)\n3. Continue Amlodipine 5mg OD\n\n### Follow-up\nRecommended in **2 weeks** to review HbA1c results and assess response to medication adjustment.",
      },
    }),
    prisma.visit.create({
      data: {
        patientId: patients[1].id,
        symptoms: "Routine follow-up. Feeling well. No complaints.",
        diagnosis: "Hypothyroidism - well controlled",
        prescription: "Continue Levothyroxine 50mcg OD empty stomach.",
        notes: "TSH levels normal. Continue current dose.",
        vitals: { bp: "110/70", pulse: "72", temp: "98.6", weight: "58" },
        visitDate: now,
      },
    }),
    prisma.visit.create({
      data: {
        patientId: patients[4].id,
        symptoms: "Sore throat, mild fever for 3 days. Difficulty swallowing.",
        diagnosis: "Acute Pharyngitis",
        prescription: "Azithromycin 500mg OD x 3 days. Paracetamol 650mg SOS. Warm saline gargles.",
        notes: "Throat congested. No tonsillar exudates. Allergic to Penicillin - avoid.",
        vitals: { bp: "120/80", pulse: "88", temp: "100.2", weight: "72" },
        visitDate: now,
      },
    }),
    // Recent visits
    prisma.visit.create({
      data: {
        patientId: patients[2].id,
        symptoms: "Increased breathlessness on exertion. Productive cough with white sputum.",
        diagnosis: "COPD Exacerbation (mild)",
        prescription: "Prednisolone 30mg OD x 5 days. Amoxicillin 500mg TDS x 7 days. Continue Tiotropium. Add Salbutamol MDI PRN.",
        notes: "SpO2 94% on room air. Bilateral rhonchi. CXR ordered.",
        vitals: { bp: "130/85", pulse: "92", temp: "99.0", weight: "65" },
        visitDate: daysAgo(2),
      },
    }),
    prisma.visit.create({
      data: {
        patientId: patients[3].id,
        symptoms: "Bilateral knee pain, worse in the morning. Difficulty climbing stairs.",
        diagnosis: "Osteoarthritis bilateral knees - flare",
        prescription: "Etoricoxib 60mg OD x 10 days. Capsaicin cream topical. Physiotherapy referral.",
        notes: "Crepitus both knees. ROM limited. Avoid NSAIDs long term due to CKD.",
        vitals: { bp: "150/88", pulse: "76", temp: "98.4", weight: "70" },
        visitDate: daysAgo(3),
      },
    }),
    prisma.visit.create({
      data: {
        patientId: patients[5].id,
        symptoms: "Severe headache right side, throbbing, with nausea. Photophobia.",
        diagnosis: "Migraine without aura",
        prescription: "Sumatriptan 50mg SOS (max 2/day). Domperidone 10mg TDS x 3 days. Avoid triggers.",
        notes: "Classic migraine presentation. Last episode 2 months ago. Stress at work identified as trigger.",
        vitals: { bp: "118/76", pulse: "78", temp: "98.6", weight: "62" },
        visitDate: daysAgo(5),
      },
    }),
    prisma.visit.create({
      data: {
        patientId: patients[6].id,
        symptoms: "Routine cardiac follow-up. Occasional chest tightness on heavy exertion.",
        diagnosis: "Stable CAD - post PTCA",
        prescription: "Continue Aspirin 75mg, Clopidogrel 75mg, Atorvastatin 40mg, Metoprolol 25mg.",
        notes: "ECG: Normal sinus rhythm. No ST changes. TMT planned.",
        vitals: { bp: "126/80", pulse: "68", temp: "98.4", weight: "75" },
        visitDate: daysAgo(7),
      },
    }),
    prisma.visit.create({
      data: {
        patientId: patients[8].id,
        symptoms: "Difficulty urinating, weak stream, frequency at night (3-4 times).",
        diagnosis: "BPH with LUTS",
        prescription: "Tamsulosin 0.4mg OD at bedtime. Continue diabetes and hypertension medications.",
        notes: "PSA to be checked. DRE: Grade 2 prostatomegaly, no nodules.",
        vitals: { bp: "138/84", pulse: "74", temp: "98.4", weight: "68" },
        visitDate: daysAgo(10),
      },
    }),
    prisma.visit.create({
      data: {
        patientId: patients[10].id,
        symptoms: "Abnormal liver function tests detected in routine checkup.",
        diagnosis: "Non-alcoholic fatty liver disease",
        prescription: "Ursodeoxycholic acid 300mg BD. Increase Atorvastatin to 40mg. Lifestyle modification advised.",
        notes: "USG: Grade 2 fatty liver. No focal lesion. ALT 68, AST 55. BMI 28.",
        vitals: { bp: "132/84", pulse: "80", temp: "98.6", weight: "82" },
        visitDate: daysAgo(14),
      },
    }),
    prisma.visit.create({
      data: {
        patientId: patients[13].id,
        symptoms: "Blurred vision both eyes. Routine diabetic eye checkup.",
        diagnosis: "Non-proliferative diabetic retinopathy",
        prescription: "Continue current diabetes medications. Referral to ophthalmologist for detailed assessment.",
        notes: "Fundoscopy: Microaneurysms and dot hemorrhages in both eyes. HbA1c: 8.2%.",
        vitals: { bp: "148/92", pulse: "78", temp: "98.4", weight: "66" },
        visitDate: daysAgo(4),
      },
    }),
  ]);

  console.log(`✅ Created ${visits.length} visits`);

  // Create follow-ups
  const followUps = await Promise.all([
    prisma.followUp.create({
      data: {
        patientId: patients[0].id,
        visitId: visits[0].id,
        scheduledDate: daysFromNow(14),
        reason: "Review HbA1c results and assess medication response",
        status: "scheduled",
      },
    }),
    prisma.followUp.create({
      data: {
        patientId: patients[2].id,
        visitId: visits[3].id,
        scheduledDate: daysFromNow(5),
        reason: "Review CXR results and reassess after steroid course",
        status: "scheduled",
      },
    }),
    prisma.followUp.create({
      data: {
        patientId: patients[3].id,
        visitId: visits[4].id,
        scheduledDate: daysFromNow(2),
        reason: "Reassess knee pain after anti-inflammatory course",
        status: "scheduled",
      },
    }),
    prisma.followUp.create({
      data: {
        patientId: patients[6].id,
        visitId: visits[6].id,
        scheduledDate: daysFromNow(7),
        reason: "Review TMT results",
        status: "scheduled",
      },
    }),
    prisma.followUp.create({
      data: {
        patientId: patients[8].id,
        visitId: visits[7].id,
        scheduledDate: daysFromNow(3),
        reason: "Review PSA report and reassess urinary symptoms",
        status: "scheduled",
      },
    }),
    // Overdue follow-ups
    prisma.followUp.create({
      data: {
        patientId: patients[5].id,
        visitId: visits[5].id,
        scheduledDate: daysAgo(3),
        reason: "Migraine follow-up - check if attacks reduced",
        status: "overdue",
      },
    }),
    prisma.followUp.create({
      data: {
        patientId: patients[10].id,
        visitId: visits[8].id,
        scheduledDate: daysAgo(1),
        reason: "Repeat LFT to check treatment response",
        status: "overdue",
      },
    }),
    prisma.followUp.create({
      data: {
        patientId: patients[13].id,
        visitId: visits[9].id,
        scheduledDate: daysFromNow(1),
        reason: "Ophthalmology referral follow-up",
        status: "scheduled",
      },
    }),
    // Completed follow-ups
    prisma.followUp.create({
      data: {
        patientId: patients[1].id,
        scheduledDate: daysAgo(7),
        reason: "TSH level review",
        status: "completed",
      },
    }),
    prisma.followUp.create({
      data: {
        patientId: patients[4].id,
        scheduledDate: daysAgo(14),
        reason: "Annual health checkup",
        status: "completed",
      },
    }),
  ]);

  console.log(`✅ Created ${followUps.length} follow-ups`);

  // Create reports
  const reports = await Promise.all([
    prisma.report.create({
      data: {
        patientId: patients[0].id,
        visitId: visits[0].id,
        testName: "HbA1c",
        labName: "Apollo Diagnostics",
        expectedDate: daysFromNow(3),
        status: "pending",
        priority: "high",
      },
    }),
    prisma.report.create({
      data: {
        patientId: patients[0].id,
        visitId: visits[0].id,
        testName: "Fasting Blood Sugar",
        labName: "Apollo Diagnostics",
        expectedDate: daysFromNow(1),
        status: "pending",
        priority: "high",
      },
    }),
    prisma.report.create({
      data: {
        patientId: patients[2].id,
        visitId: visits[3].id,
        testName: "Chest X-Ray PA View",
        labName: "MIOT Radiology",
        expectedDate: daysFromNow(1),
        status: "pending",
        priority: "high",
      },
    }),
    prisma.report.create({
      data: {
        patientId: patients[6].id,
        visitId: visits[6].id,
        testName: "Treadmill Test (TMT)",
        labName: "Vijaya Heart Centre",
        expectedDate: daysFromNow(5),
        status: "pending",
        priority: "high",
      },
    }),
    prisma.report.create({
      data: {
        patientId: patients[8].id,
        visitId: visits[7].id,
        testName: "PSA (Prostate Specific Antigen)",
        labName: "SRL Diagnostics",
        expectedDate: daysFromNow(2),
        status: "pending",
        priority: "normal",
      },
    }),
    // Overdue reports
    prisma.report.create({
      data: {
        patientId: patients[3].id,
        testName: "Serum Creatinine & eGFR",
        labName: "Lal Path Labs",
        expectedDate: daysAgo(2),
        status: "pending",
        priority: "normal",
        notes: "For CKD monitoring",
      },
    }),
    prisma.report.create({
      data: {
        patientId: patients[13].id,
        visitId: visits[9].id,
        testName: "Fundus Photography",
        labName: "Sankara Eye Hospital",
        expectedDate: daysAgo(1),
        status: "pending",
        priority: "high",
      },
    }),
    // Received reports
    prisma.report.create({
      data: {
        patientId: patients[1].id,
        testName: "Thyroid Profile (TSH, T3, T4)",
        labName: "Thyrocare",
        expectedDate: daysAgo(10),
        receivedDate: daysAgo(8),
        status: "reviewed",
        priority: "normal",
        notes: "TSH: 3.2 mIU/L (Normal). Continue current dose.",
      },
    }),
    prisma.report.create({
      data: {
        patientId: patients[10].id,
        visitId: visits[8].id,
        testName: "Liver Function Test",
        labName: "SRL Diagnostics",
        expectedDate: daysAgo(7),
        receivedDate: daysAgo(5),
        status: "reviewed",
        isAbnormal: true,
        priority: "normal",
        notes: "ALT: 68 U/L (High), AST: 55 U/L (High), ALP: Normal. Fatty liver changes.",
      },
    }),
    prisma.report.create({
      data: {
        patientId: patients[4].id,
        testName: "Complete Blood Count",
        labName: "Apollo Diagnostics",
        expectedDate: daysAgo(15),
        receivedDate: daysAgo(13),
        status: "reviewed",
        priority: "low",
        notes: "All parameters within normal limits.",
      },
    }),
    prisma.report.create({
      data: {
        patientId: patients[11].id,
        testName: "RA Factor & Anti-CCP",
        labName: "Metropolis Labs",
        expectedDate: daysFromNow(4),
        status: "pending",
        priority: "normal",
      },
    }),
    prisma.report.create({
      data: {
        patientId: patients[14].id,
        testName: "Serum Cortisol (Morning)",
        labName: "Lal Path Labs",
        expectedDate: daysAgo(3),
        receivedDate: daysAgo(1),
        status: "received",
        priority: "normal",
        notes: "Awaiting doctor review.",
      },
    }),
  ]);

  console.log(`✅ Created ${reports.length} reports`);

  // Create visit vitals
  console.log("🩺 Creating visit vitals...");

  const vitalsData = [
    {
      patientId: patients[0].id,
      visitDate: now,
      temperature: new Prisma.Decimal(98.6),
      bloodPressure: "140/90",
      heartRate: 82,
      spo2: 97,
      weight: new Prisma.Decimal(78.0),
      height: new Prisma.Decimal(170.0),
      symptoms: "Headache, mild fever",
      recordedBy: management.id,
      visitId: visits[0]?.id || null,
    },
    {
      patientId: patients[1].id,
      visitDate: now,
      temperature: new Prisma.Decimal(98.4),
      bloodPressure: "110/70",
      heartRate: 72,
      spo2: 99,
      weight: new Prisma.Decimal(58.0),
      height: new Prisma.Decimal(160.0),
      symptoms: "Routine follow-up, no complaints",
      recordedBy: management.id,
      visitId: visits[1]?.id || null,
    },
    {
      patientId: patients[2].id,
      visitDate: daysAgo(2),
      temperature: new Prisma.Decimal(99.0),
      bloodPressure: "130/85",
      heartRate: 92,
      spo2: 94,
      weight: new Prisma.Decimal(65.0),
      height: new Prisma.Decimal(168.0),
      symptoms: "Breathlessness on exertion, productive cough",
      recordedBy: management.id,
      visitId: visits[3]?.id || null,
    },
    {
      patientId: patients[3].id,
      visitDate: daysAgo(3),
      temperature: new Prisma.Decimal(98.4),
      bloodPressure: "150/88",
      heartRate: 76,
      spo2: 98,
      weight: new Prisma.Decimal(70.0),
      height: new Prisma.Decimal(155.0),
      symptoms: "Bilateral knee pain, difficulty climbing stairs",
      recordedBy: management.id,
      visitId: visits[4]?.id || null,
    },
    {
      patientId: patients[13].id,
      visitDate: daysAgo(4),
      temperature: new Prisma.Decimal(98.4),
      bloodPressure: "148/92",
      heartRate: 78,
      spo2: 97,
      weight: new Prisma.Decimal(66.0),
      height: new Prisma.Decimal(158.0),
      symptoms: "Blurred vision both eyes",
      recordedBy: management.id,
      visitId: visits[9]?.id || null,
    },
    {
      patientId: patients[6].id,
      visitDate: daysAgo(7),
      temperature: new Prisma.Decimal(98.4),
      bloodPressure: "126/80",
      heartRate: 68,
      spo2: 98,
      weight: new Prisma.Decimal(75.0),
      height: new Prisma.Decimal(172.0),
      symptoms: "Routine cardiac follow-up, occasional chest tightness",
      recordedBy: management.id,
      visitId: visits[6]?.id || null,
    },
    {
      patientId: patients[8].id,
      visitDate: daysAgo(10),
      temperature: new Prisma.Decimal(98.6),
      bloodPressure: "162/96",
      heartRate: 88,
      spo2: 96,
      weight: new Prisma.Decimal(68.0),
      height: new Prisma.Decimal(165.0),
      symptoms: "Difficulty urinating, nocturia",
      recordedBy: management.id,
      visitId: visits[7]?.id || null,
    },
    {
      patientId: patients[4].id,
      visitDate: now,
      temperature: new Prisma.Decimal(100.2),
      bloodPressure: "120/80",
      heartRate: 88,
      spo2: 98,
      weight: new Prisma.Decimal(72.0),
      height: new Prisma.Decimal(175.0),
      symptoms: "Sore throat, mild fever, difficulty swallowing",
      recordedBy: management.id,
      visitId: visits[2]?.id || null,
    },
    {
      patientId: patients[10].id,
      visitDate: daysAgo(14),
      temperature: new Prisma.Decimal(98.6),
      bloodPressure: "132/84",
      heartRate: 80,
      spo2: 91,
      weight: new Prisma.Decimal(82.0),
      height: new Prisma.Decimal(169.0),
      symptoms: "Abnormal liver function tests",
      recordedBy: management.id,
      visitId: visits[8]?.id || null,
    },
    {
      patientId: patients[7].id,
      visitDate: daysAgo(20),
      temperature: new Prisma.Decimal(98.2),
      bloodPressure: "118/74",
      heartRate: 70,
      spo2: 99,
      weight: new Prisma.Decimal(55.0),
      height: new Prisma.Decimal(162.0),
      symptoms: "General wellness checkup",
      recordedBy: management.id,
      visitId: null,
    },
  ];

  await prisma.visitVitals.createMany({ data: vitalsData });

  console.log(`✅ Created ${vitalsData.length} visit vitals`);
  console.log("\n🎉 Seed completed successfully!");
  console.log(`   📊 ${patients.length} patients`);
  console.log(`   🏥 ${visits.length} visits`);
  console.log(`   📅 ${followUps.length} follow-ups`);
  console.log(`   📋 ${reports.length} reports`);
  console.log(`   🩺 ${vitalsData.length} visit vitals`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
