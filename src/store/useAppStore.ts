import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Member,
  TrainingPlan,
  PlanExercise,
  ClassRecord,
  RecordSet,
  Assessment,
  Booking,
  Photo,
  PlanTemplate,
  TemplateExercise
} from '@/types';
import { seedData, generateId } from '../data/seedData';

type CalendarView = 'month' | 'week';

interface AppState {
  members: Member[];
  plans: TrainingPlan[];
  planExercises: PlanExercise[];
  records: ClassRecord[];
  recordSets: RecordSet[];
  assessments: Assessment[];
  bookings: Booking[];
  photos: Photo[];
  templates: PlanTemplate[];
  templateExercises: TemplateExercise[];
  currentMemberId: string | null;
  currentDate: string;
  calendarView: CalendarView;

  addMember: (data: Omit<Member, 'id'>) => void;
  updateMember: (id: string, data: Partial<Member>) => void;
  deleteMember: (id: string) => void;

  addPlan: (data: Omit<TrainingPlan, 'id'>) => string;
  updatePlan: (id: string, data: Partial<TrainingPlan>) => void;
  duplicatePlan: (id: string, newStartDate: string, newEndDate: string, weekNumber: number) => string;
  deletePlan: (id: string) => void;
  addPlanExercise: (data: Omit<PlanExercise, 'id'>) => void;
  updatePlanExercise: (id: string, data: Partial<PlanExercise>) => void;
  deletePlanExercise: (id: string) => void;
  applyTemplate: (templateId: string, planId: string) => void;

  addRecord: (data: Omit<ClassRecord, 'id'>) => string;
  updateRecord: (id: string, data: Partial<ClassRecord>) => void;
  deleteRecord: (id: string) => void;
  addRecordSet: (data: Omit<RecordSet, 'id'>) => void;
  updateRecordSet: (id: string, data: Partial<RecordSet>) => void;
  deleteRecordSet: (id: string) => void;

  addAssessment: (data: Omit<Assessment, 'id'>) => void;
  deleteAssessment: (id: string) => void;

  addBooking: (data: Omit<Booking, 'id'>) => string;
  updateBooking: (id: string, data: Partial<Booking>) => void;
  deleteBooking: (id: string) => void;
  cancelBooking: (id: string) => void;
  markLeave: (id: string, makeupDate?: string, makeupTime?: string) => void;
  checkConflicts: (date: string, startTime: string, endTime: string, excludeId?: string) => Booking[];

  addPhoto: (data: Omit<Photo, 'id' | 'uploadedAt'>) => void;
  deletePhoto: (id: string) => void;

  saveTemplate: (name: string, category: string, description: string, planId: string) => string;
  deleteTemplate: (id: string) => void;

  setCurrentMemberId: (id: string | null) => void;
  setCurrentDate: (date: string) => void;
  setCalendarView: (view: CalendarView) => void;

  exportMemberSummary: (memberId: string) => {
    member: Member | undefined;
    stats: {
      totalPlans: number;
      totalRecords: number;
      totalBookings: number;
      completedBookings: number;
      avgCompletionRate: number;
      avgOverallRPE: number;
      totalAssessments: number;
    };
    plans: TrainingPlan[];
    records: (ClassRecord & { sets: RecordSet[] })[];
    assessments: Assessment[];
    bookings: Booking[];
    latestAssessment: Assessment | undefined;
    firstAssessment: Assessment | undefined;
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...seedData,
      currentMemberId: null,
      currentDate: '2026-06-12',
      calendarView: 'week',

      addMember: (data) =>
        set((s) => ({ members: [...s.members, { id: generateId(), ...data }] })),
      updateMember: (id, data) =>
        set((s) => ({
          members: s.members.map((m) => (m.id === id ? { ...m, ...data } : m))
        })),
      deleteMember: (id) =>
        set((s) => {
          const planIds = s.plans.filter((p) => p.memberId === id).map((p) => p.id);
          const recordIds = s.records.filter((r) => r.memberId === id).map((r) => r.id);
          return {
            members: s.members.filter((m) => m.id !== id),
            plans: s.plans.filter((p) => p.memberId !== id),
            planExercises: s.planExercises.filter((pe) => !planIds.includes(pe.planId)),
            records: s.records.filter((r) => r.memberId !== id),
            recordSets: s.recordSets.filter((rs) => !recordIds.includes(rs.recordId)),
            assessments: s.assessments.filter((a) => a.memberId !== id),
            bookings: s.bookings.filter((b) => b.memberId !== id),
            photos: s.photos.filter((p) => !recordIds.includes(p.recordId))
          };
        }),

      addPlan: (data) => {
        const id = generateId();
        set((s) => ({ plans: [...s.plans, { id, ...data }] }));
        return id;
      },
      updatePlan: (id, data) =>
        set((s) => ({
          plans: s.plans.map((p) => (p.id === id ? { ...p, ...data } : p))
        })),
      duplicatePlan: (id, newStartDate, newEndDate, weekNumber) => {
        const state = get();
        const srcPlan = state.plans.find((p) => p.id === id);
        if (!srcPlan) return '';
        const newId = generateId();
        const srcExercises = state.planExercises.filter((pe) => pe.planId === id);
        const newExercises = srcExercises.map((pe) => ({
          ...pe,
          id: generateId(),
          planId: newId
        }));
        set((s) => ({
          plans: [
            ...s.plans,
            {
              ...srcPlan,
              id: newId,
              name: srcPlan.name + ' (副本)',
              startDate: newStartDate,
              endDate: newEndDate,
              weekNumber,
              status: '未开始'
            }
          ],
          planExercises: [...s.planExercises, ...newExercises]
        }));
        return newId;
      },
      deletePlan: (id) =>
        set((s) => ({
          plans: s.plans.filter((p) => p.id !== id),
          planExercises: s.planExercises.filter((pe) => pe.planId !== id)
        })),
      addPlanExercise: (data) =>
        set((s) => ({ planExercises: [...s.planExercises, { id: generateId(), ...data }] })),
      updatePlanExercise: (id, data) =>
        set((s) => ({
          planExercises: s.planExercises.map((pe) => (pe.id === id ? { ...pe, ...data } : pe))
        })),
      deletePlanExercise: (id) =>
        set((s) => ({ planExercises: s.planExercises.filter((pe) => pe.id !== id) })),
      applyTemplate: (templateId, planId) => {
        const state = get();
        const tplExercises = state.templateExercises.filter((te) => te.templateId === templateId);
        const existingCount = state.planExercises.filter((pe) => pe.planId === planId).length;
        let idx = existingCount;
        const newExercises: PlanExercise[] = tplExercises.map((te) => ({
          id: generateId(),
          planId,
          name: te.name,
          muscleGroup: te.muscleGroup,
          sets: te.sets,
          reps: te.reps,
          weight: te.weight,
          rpe: te.rpe,
          dayOfWeek: te.dayOfWeek,
          orderIndex: ++idx,
          notes: ''
        }));
        set((s) => ({ planExercises: [...s.planExercises, ...newExercises] }));
      },

      addRecord: (data) => {
        const id = generateId();
        set((s) => ({ records: [...s.records, { id, ...data }] }));
        return id;
      },
      updateRecord: (id, data) =>
        set((s) => ({
          records: s.records.map((r) => (r.id === id ? { ...r, ...data } : r))
        })),
      deleteRecord: (id) =>
        set((s) => ({
          records: s.records.filter((r) => r.id !== id),
          recordSets: s.recordSets.filter((rs) => rs.recordId !== id),
          photos: s.photos.filter((p) => p.recordId !== id)
        })),
      addRecordSet: (data) =>
        set((s) => ({ recordSets: [...s.recordSets, { id: generateId(), ...data }] })),
      updateRecordSet: (id, data) =>
        set((s) => ({
          recordSets: s.recordSets.map((rs) => (rs.id === id ? { ...rs, ...data } : rs))
        })),
      deleteRecordSet: (id) =>
        set((s) => ({ recordSets: s.recordSets.filter((rs) => rs.id !== id) })),

      addAssessment: (data) =>
        set((s) => ({ assessments: [...s.assessments, { id: generateId(), ...data }] })),
      deleteAssessment: (id) =>
        set((s) => ({ assessments: s.assessments.filter((a) => a.id !== id) })),

      addBooking: (data) => {
        const id = generateId();
        set((s) => ({ bookings: [...s.bookings, { id, ...data }] }));
        return id;
      },
      updateBooking: (id, data) =>
        set((s) => ({
          bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...data } : b))
        })),
      deleteBooking: (id) =>
        set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) })),
      cancelBooking: (id) =>
        set((s) => ({
          bookings: s.bookings.map((b) => (b.id === id ? { ...b, status: '已取消' } : b))
        })),
      markLeave: (id, makeupDate, makeupTime) =>
        set((s) => ({
          bookings: s.bookings.map((b) => {
            if (b.id !== id) return b;
            const updated: Booking = { ...b, status: '请假' };
            if (makeupDate && makeupTime) {
              const [sh, sm] = makeupTime.split('-')[0].split(':');
              const [eh, em] = makeupTime.split('-')[1]
                ? makeupTime.split('-')[1].split(':')
                : [String(parseInt(sh) + 1), sm];
              const makeupId = generateId();
              setTimeout(() => {
                get().addBooking({
                  memberId: b.memberId,
                  date: makeupDate,
                  startTime: `${sh}:${sm || '00'}`,
                  endTime: `${eh}:${em || '00'}`,
                  status: '待上课',
                  isMakeup: true,
                  makeupFor: id,
                  notes: '补课'
                });
              }, 0);
            }
            return updated;
          })
        })),
      checkConflicts: (date, startTime, endTime, excludeId) => {
        const state = get();
        const startMin =
          parseInt(startTime.split(':')[0]) * 60 + parseInt(startTime.split(':')[1]);
        const endMin =
          parseInt(endTime.split(':')[0]) * 60 + parseInt(endTime.split(':')[1]);
        return state.bookings.filter((b) => {
          if (excludeId && b.id === excludeId) return false;
          if (b.date !== date) return false;
          if (['已取消', '请假'].includes(b.status)) return false;
          const bStartMin =
            parseInt(b.startTime.split(':')[0]) * 60 + parseInt(b.startTime.split(':')[1]);
          const bEndMin =
            parseInt(b.endTime.split(':')[0]) * 60 + parseInt(b.endTime.split(':')[1]);
          return startMin < bEndMin && endMin > bStartMin;
        });
      },

      addPhoto: (data) =>
        set((s) => ({
          photos: [
            ...s.photos,
            { id: generateId(), uploadedAt: new Date().toISOString(), ...data }
          ]
        })),
      deletePhoto: (id) =>
        set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),

      saveTemplate: (name, category, description, planId) => {
        const state = get();
        const tplId = generateId();
        const exercises = state.planExercises.filter((pe) => pe.planId === planId);
        const tplExercises: TemplateExercise[] = exercises.map((pe) => ({
          id: generateId(),
          templateId: tplId,
          name: pe.name,
          muscleGroup: pe.muscleGroup,
          sets: pe.sets,
          reps: pe.reps,
          weight: pe.weight,
          rpe: pe.rpe,
          dayOfWeek: pe.dayOfWeek
        }));
        set((s) => ({
          templates: [
            ...s.templates,
            { id: tplId, name, category, description }
          ],
          templateExercises: [...s.templateExercises, ...tplExercises]
        }));
        return tplId;
      },
      deleteTemplate: (id) =>
        set((s) => ({
          templates: s.templates.filter((t) => t.id !== id),
          templateExercises: s.templateExercises.filter((te) => te.templateId !== id)
        })),

      setCurrentMemberId: (id) => set({ currentMemberId: id }),
      setCurrentDate: (date) => set({ currentDate: date }),
      setCalendarView: (view) => set({ calendarView: view }),

      exportMemberSummary: (memberId) => {
        const s = get();
        const member = s.members.find((m) => m.id === memberId);
        const memberPlans = s.plans.filter((p) => p.memberId === memberId);
        const memberRecords = s.records.filter((r) => r.memberId === memberId);
        const memberBookings = s.bookings.filter((b) => b.memberId === memberId);
        const memberAssessments = [...s.assessments
          .filter((a) => a.memberId === memberId)]
          .sort((a, b) => a.date.localeCompare(b.date));
        const completedBookings = memberBookings.filter((b) => b.status === '已完成').length;
        const recordsWithSets = memberRecords.map((r) => ({
          ...r,
          sets: s.recordSets.filter((rs) => rs.recordId === r.id)
        }));
        const avgCompletionRate =
          memberRecords.length > 0
            ? memberRecords.reduce((sum, r) => sum + r.completionRate, 0) / memberRecords.length
            : 0;
        const avgOverallRPE =
          memberRecords.length > 0
            ? memberRecords.reduce((sum, r) => sum + r.overallRPE, 0) / memberRecords.length
            : 0;
        return {
          member,
          stats: {
            totalPlans: memberPlans.length,
            totalRecords: memberRecords.length,
            totalBookings: memberBookings.length,
            completedBookings,
            avgCompletionRate: Math.round(avgCompletionRate * 10) / 10,
            avgOverallRPE: Math.round(avgOverallRPE * 10) / 10,
            totalAssessments: memberAssessments.length
          },
          plans: memberPlans,
          records: recordsWithSets,
          assessments: memberAssessments,
          bookings: memberBookings,
          latestAssessment: memberAssessments[memberAssessments.length - 1],
          firstAssessment: memberAssessments[0]
        };
      }
    }),
    {
      name: 'smart-gym-store',
      partialize: (state) =>
        Object.fromEntries(
          Object.entries(state).filter(
            ([key]) =>
              !['currentMemberId', 'currentDate', 'calendarView'].includes(key)
          )
        ) as any
    }
  )
);
