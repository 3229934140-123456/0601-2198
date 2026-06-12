export interface Member {
  id: string;
  name: string;
  gender: string;
  age: number;
  phone: string;
  avatar: string;
  height?: number;
  weight?: number;
  goal: string;
  contraindications: string;
  joinDate: string;
  notes: string;
}

export interface TrainingPlan {
  id: string;
  memberId: string;
  name: string;
  weekNumber: number;
  startDate: string;
  endDate: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlanExercise {
  id: string;
  planId: string;
  name: string;
  muscleGroup: string;
  sets: number;
  reps: number;
  weight: string;
  rpe: number;
  dayOfWeek: number;
  orderIndex: number;
  notes: string;
}

export interface ClassRecord {
  id: string;
  memberId: string;
  bookingId: string;
  date: string;
  duration: number;
  completionRate: number;
  overallRPE: number;
  summary: string;
}

export interface RecordSet {
  id: string;
  recordId: string;
  exerciseName: string;
  setNumber: number;
  actualWeight: number;
  actualReps: number;
  rpe: number;
  completed: boolean;
}

export interface Assessment {
  id: string;
  memberId: string;
  date: string;
  height: number;
  weight: number;
  bmi: number;
  bodyFat: number;
  muscleMass: number;
  waist: number;
  chest: number;
  hips: number;
  nextReminder: string;
}

export interface Booking {
  id: string;
  memberId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  isMakeup: boolean;
  makeupFor: string;
  notes: string;
}

export interface Photo {
  id: string;
  recordId: string;
  dataUrl: string;
  caption: string;
  uploadedAt: string;
}

export interface PlanTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
}

export interface TemplateExercise {
  id: string;
  templateId: string;
  name: string;
  muscleGroup: string;
  sets: number;
  reps: number;
  weight: string;
  rpe: number;
  dayOfWeek: number;
}
