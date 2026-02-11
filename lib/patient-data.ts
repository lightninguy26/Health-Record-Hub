import AsyncStorage from "@react-native-async-storage/async-storage";

export interface MedicalHistory {
  pastConditions?: string;
  surgicalHistory?: string;
  familyHistory?: string;
  socialHistory?: string;
  immunizations?: string;
  currentMedications?: string;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other";
  ward: string;
  roomNumber: string;
  bloodType: string;
  allergies: string[];
  emergencyContact: string;
  emergencyPhone: string;
  admissionDate: string;
  diagnosis: string;
  status: "Active" | "Discharged" | "Critical";
  medicalHistory?: MedicalHistory;
}

export interface VitalSign {
  id: string;
  patientId: string;
  timestamp: string;
  heartRate: number;
  systolic: number;
  diastolic: number;
  temperature: number;
  spO2: number;
  respiratoryRate: number;
  notes?: string;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  timestamp: string;
  category: "Assessment" | "Progress" | "Procedure" | "Discharge" | "Admission";
  content: string;
  author: string;
}

export interface Medication {
  id: string;
  patientId: string;
  name: string;
  dosage: string;
  frequency: string;
  route: string;
  startDate: string;
  endDate?: string;
  status: "Active" | "Discontinued" | "Completed";
  prescribedBy: string;
}

const KEYS = {
  PATIENTS: "epr_patients",
  VITALS: "epr_vitals",
  NOTES: "epr_notes",
  MEDICATIONS: "epr_medications",
};

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export async function getPatients(): Promise<Patient[]> {
  const data = await AsyncStorage.getItem(KEYS.PATIENTS);
  return data ? JSON.parse(data) : [];
}

export async function getPatient(id: string): Promise<Patient | undefined> {
  const patients = await getPatients();
  return patients.find((p) => p.id === id);
}

export async function addPatient(patient: Omit<Patient, "id">): Promise<Patient> {
  const patients = await getPatients();
  const newPatient: Patient = { ...patient, id: generateId() };
  patients.push(newPatient);
  await AsyncStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
  return newPatient;
}

export async function updatePatient(id: string, updates: Partial<Patient>): Promise<Patient | undefined> {
  const patients = await getPatients();
  const index = patients.findIndex((p) => p.id === id);
  if (index === -1) return undefined;
  patients[index] = { ...patients[index], ...updates };
  await AsyncStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
  return patients[index];
}

export async function deletePatient(id: string): Promise<void> {
  const patients = await getPatients();
  const filtered = patients.filter((p) => p.id !== id);
  await AsyncStorage.setItem(KEYS.PATIENTS, JSON.stringify(filtered));
  const vitals = await getVitals(id);
  if (vitals.length > 0) {
    const allVitals = await getAllVitals();
    await AsyncStorage.setItem(KEYS.VITALS, JSON.stringify(allVitals.filter((v) => v.patientId !== id)));
  }
  const notes = await getNotes(id);
  if (notes.length > 0) {
    const allNotes = await getAllNotes();
    await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(allNotes.filter((n) => n.patientId !== id)));
  }
  const meds = await getMedications(id);
  if (meds.length > 0) {
    const allMeds = await getAllMedications();
    await AsyncStorage.setItem(KEYS.MEDICATIONS, JSON.stringify(allMeds.filter((m) => m.patientId !== id)));
  }
}

async function getAllVitals(): Promise<VitalSign[]> {
  const data = await AsyncStorage.getItem(KEYS.VITALS);
  return data ? JSON.parse(data) : [];
}

export async function getVitals(patientId: string): Promise<VitalSign[]> {
  const all = await getAllVitals();
  return all.filter((v) => v.patientId === patientId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function addVital(vital: Omit<VitalSign, "id">): Promise<VitalSign> {
  const all = await getAllVitals();
  const newVital: VitalSign = { ...vital, id: generateId() };
  all.push(newVital);
  await AsyncStorage.setItem(KEYS.VITALS, JSON.stringify(all));
  return newVital;
}

async function getAllNotes(): Promise<ClinicalNote[]> {
  const data = await AsyncStorage.getItem(KEYS.NOTES);
  return data ? JSON.parse(data) : [];
}

export async function getNotes(patientId: string): Promise<ClinicalNote[]> {
  const all = await getAllNotes();
  return all.filter((n) => n.patientId === patientId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function addNote(note: Omit<ClinicalNote, "id">): Promise<ClinicalNote> {
  const all = await getAllNotes();
  const newNote: ClinicalNote = { ...note, id: generateId() };
  all.push(newNote);
  await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(all));
  return newNote;
}

async function getAllMedications(): Promise<Medication[]> {
  const data = await AsyncStorage.getItem(KEYS.MEDICATIONS);
  return data ? JSON.parse(data) : [];
}

export async function getMedications(patientId: string): Promise<Medication[]> {
  const all = await getAllMedications();
  return all.filter((m) => m.patientId === patientId);
}

export async function addMedication(med: Omit<Medication, "id">): Promise<Medication> {
  const all = await getAllMedications();
  const newMed: Medication = { ...med, id: generateId() };
  all.push(newMed);
  await AsyncStorage.setItem(KEYS.MEDICATIONS, JSON.stringify(all));
  return newMed;
}

export async function updateMedication(id: string, updates: Partial<Medication>): Promise<Medication | undefined> {
  const all = await getAllMedications();
  const index = all.findIndex((m) => m.id === id);
  if (index === -1) return undefined;
  all[index] = { ...all[index], ...updates };
  await AsyncStorage.setItem(KEYS.MEDICATIONS, JSON.stringify(all));
  return all[index];
}

export const WARDS = [
  "General Medicine",
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "ICU",
  "Emergency",
  "Surgery",
  "Oncology",
  "Maternity",
];

export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export function getPatientMRN(patient: Patient): string {
  return `MRN-${patient.id.slice(-6).toUpperCase()}`;
}

export function getAge(dateOfBirth: string): number {
  const today = new Date();
  const birth = new Date(dateOfBirth);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function formatDate(dateString: string): string {
  const d = new Date(dateString);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatDateTime(dateString: string): string {
  const d = new Date(dateString);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function getStatusColor(status: Patient["status"]): string {
  switch (status) {
    case "Active":
      return "#2DA67E";
    case "Critical":
      return "#E8604C";
    case "Discharged":
      return "#6B7A94";
  }
}

export function getVitalStatus(vital: VitalSign): { label: string; color: string } {
  if (vital.heartRate > 100 || vital.heartRate < 60) return { label: "Abnormal", color: "#E8604C" };
  if (vital.systolic > 140 || vital.diastolic > 90) return { label: "Elevated", color: "#E9A23B" };
  if (vital.temperature > 38 || vital.temperature < 36) return { label: "Abnormal", color: "#E8604C" };
  if (vital.spO2 < 95) return { label: "Low", color: "#E8604C" };
  return { label: "Normal", color: "#2DA67E" };
}

export async function seedDemoData(): Promise<void> {
  const existing = await getPatients();
  if (existing.length > 0) return;

  const demoPatients: Omit<Patient, "id">[] = [
    {
      firstName: "Sarah",
      lastName: "Mitchell",
      dateOfBirth: "1985-03-15",
      gender: "Female",
      ward: "Cardiology",
      roomNumber: "402A",
      bloodType: "A+",
      allergies: ["Penicillin", "Latex"],
      emergencyContact: "James Mitchell",
      emergencyPhone: "555-0123",
      admissionDate: "2026-02-05",
      diagnosis: "Atrial Fibrillation",
      status: "Active",
    },
    {
      firstName: "Robert",
      lastName: "Chen",
      dateOfBirth: "1958-11-22",
      gender: "Male",
      ward: "ICU",
      roomNumber: "ICU-3",
      bloodType: "O-",
      allergies: ["Sulfa drugs"],
      emergencyContact: "Linda Chen",
      emergencyPhone: "555-0456",
      admissionDate: "2026-02-09",
      diagnosis: "Acute Respiratory Distress",
      status: "Critical",
    },
    {
      firstName: "Emily",
      lastName: "Rodriguez",
      dateOfBirth: "1992-07-08",
      gender: "Female",
      ward: "Orthopedics",
      roomNumber: "305B",
      bloodType: "B+",
      allergies: [],
      emergencyContact: "Maria Rodriguez",
      emergencyPhone: "555-0789",
      admissionDate: "2026-02-01",
      diagnosis: "Fractured Tibia - Post-Op",
      status: "Active",
    },
    {
      firstName: "David",
      lastName: "Thompson",
      dateOfBirth: "1970-01-30",
      gender: "Male",
      ward: "General Medicine",
      roomNumber: "201A",
      bloodType: "AB+",
      allergies: ["Aspirin", "Ibuprofen", "Codeine"],
      emergencyContact: "Karen Thompson",
      emergencyPhone: "555-0321",
      admissionDate: "2026-01-28",
      diagnosis: "Type 2 Diabetes - Uncontrolled",
      status: "Active",
    },
    {
      firstName: "Aisha",
      lastName: "Patel",
      dateOfBirth: "2000-09-12",
      gender: "Female",
      ward: "Neurology",
      roomNumber: "508",
      bloodType: "O+",
      allergies: [],
      emergencyContact: "Raj Patel",
      emergencyPhone: "555-0654",
      admissionDate: "2026-02-10",
      diagnosis: "Migraine with Aura",
      status: "Active",
    },
  ];

  const addedPatients: Patient[] = [];
  for (const p of demoPatients) {
    const added = await addPatient(p);
    addedPatients.push(added);
  }

  await addVital({
    patientId: addedPatients[0].id,
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    heartRate: 88,
    systolic: 128,
    diastolic: 82,
    temperature: 37.1,
    spO2: 97,
    respiratoryRate: 16,
  });
  await addVital({
    patientId: addedPatients[0].id,
    timestamp: new Date().toISOString(),
    heartRate: 92,
    systolic: 132,
    diastolic: 85,
    temperature: 37.0,
    spO2: 98,
    respiratoryRate: 18,
  });

  await addVital({
    patientId: addedPatients[1].id,
    timestamp: new Date().toISOString(),
    heartRate: 112,
    systolic: 158,
    diastolic: 95,
    temperature: 38.4,
    spO2: 91,
    respiratoryRate: 24,
  });

  await addNote({
    patientId: addedPatients[0].id,
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    category: "Admission",
    content: "Patient admitted with complaints of palpitations and shortness of breath. ECG shows atrial fibrillation with rapid ventricular response. Started on rate control with metoprolol.",
    author: "Dr. Williams",
  });
  await addNote({
    patientId: addedPatients[0].id,
    timestamp: new Date().toISOString(),
    category: "Progress",
    content: "Heart rate improving with medication. Patient resting comfortably. Continue current management plan.",
    author: "Dr. Williams",
  });

  await addNote({
    patientId: addedPatients[1].id,
    timestamp: new Date().toISOString(),
    category: "Assessment",
    content: "Patient on mechanical ventilation. FiO2 reduced to 60%. ABG showing improvement. Sedation weaning initiated.",
    author: "Dr. Nguyen",
  });

  await addMedication({
    patientId: addedPatients[0].id,
    name: "Metoprolol",
    dosage: "50mg",
    frequency: "Twice daily",
    route: "Oral",
    startDate: "2026-02-05",
    status: "Active",
    prescribedBy: "Dr. Williams",
  });
  await addMedication({
    patientId: addedPatients[0].id,
    name: "Warfarin",
    dosage: "5mg",
    frequency: "Once daily",
    route: "Oral",
    startDate: "2026-02-06",
    status: "Active",
    prescribedBy: "Dr. Williams",
  });

  await addMedication({
    patientId: addedPatients[1].id,
    name: "Norepinephrine",
    dosage: "0.1mcg/kg/min",
    frequency: "Continuous infusion",
    route: "IV",
    startDate: "2026-02-09",
    status: "Active",
    prescribedBy: "Dr. Nguyen",
  });

  await addMedication({
    patientId: addedPatients[3].id,
    name: "Metformin",
    dosage: "1000mg",
    frequency: "Twice daily",
    route: "Oral",
    startDate: "2026-01-28",
    status: "Active",
    prescribedBy: "Dr. Pham",
  });
  await addMedication({
    patientId: addedPatients[3].id,
    name: "Insulin Glargine",
    dosage: "20 units",
    frequency: "Once daily at bedtime",
    route: "Subcutaneous",
    startDate: "2026-01-29",
    status: "Active",
    prescribedBy: "Dr. Pham",
  });
}
