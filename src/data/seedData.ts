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

export interface SeedData {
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
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const members: Member[] = [
  {
    id: 'm001',
    name: '张明',
    gender: '男',
    age: 28,
    phone: '13800138001',
    avatar: '',
    goal: '减脂',
    contraindications: '膝盖禁忌，避免深蹲、硬拉等负重膝部动作',
    joinDate: '2026-03-15',
    notes: 'IT从业者，久坐，每周可训练4次'
  },
  {
    id: 'm002',
    name: '李娜',
    gender: '女',
    age: 32,
    phone: '13800138002',
    avatar: '',
    goal: '增肌',
    contraindications: '肩袖损伤，避免过顶推举动作',
    joinDate: '2026-04-01',
    notes: '健身爱好者，有1年训练基础，专注上肢发展'
  },
  {
    id: 'm003',
    name: '王强',
    gender: '男',
    age: 45,
    phone: '13800138003',
    avatar: '',
    goal: '康复',
    contraindications: '腰椎间盘突出(L4-L5)，禁止弯腰负重、扭转动作',
    joinDate: '2026-02-20',
    notes: '术后康复第3个月，以核心稳定和功能性训练为主'
  }
];

const plans: TrainingPlan[] = [
  {
    id: 'p001',
    memberId: 'm001',
    name: '减脂循环训练 · 第1周',
    weekNumber: 1,
    startDate: '2026-06-08',
    endDate: '2026-06-14',
    status: '进行中',
    createdAt: '2026-06-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z'
  },
  {
    id: 'p002',
    memberId: 'm002',
    name: '上肢力量周期 · 第2周',
    weekNumber: 2,
    startDate: '2026-06-08',
    endDate: '2026-06-14',
    status: '进行中',
    createdAt: '2026-06-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z'
  },
  {
    id: 'p003',
    memberId: 'm003',
    name: '腰背康复 · 第4周',
    weekNumber: 4,
    startDate: '2026-06-08',
    endDate: '2026-06-14',
    status: '进行中',
    createdAt: '2026-06-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z'
  },
  {
    id: 'p004',
    memberId: 'm001',
    name: '减脂循环训练 · 第2周',
    weekNumber: 2,
    startDate: '2026-06-15',
    endDate: '2026-06-21',
    status: '未开始',
    createdAt: '2026-06-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z'
  }
];

const planExercises: PlanExercise[] = [
  { id: 'pe001', planId: 'p001', name: '坐姿腿屈伸', muscleGroup: '腿部', sets: 4, reps: 15, weight: '25kg', rpe: 7, dayOfWeek: 1, orderIndex: 1, notes: '控制节奏，避免锁膝' },
  { id: 'pe002', planId: 'p001', name: '高位下拉', muscleGroup: '背部', sets: 4, reps: 12, weight: '40kg', rpe: 8, dayOfWeek: 1, orderIndex: 2, notes: '' },
  { id: 'pe003', planId: 'p001', name: '平板支撑', muscleGroup: '核心', sets: 3, reps: 60, weight: '自重', rpe: 7, dayOfWeek: 1, orderIndex: 3, notes: '秒' },
  { id: 'pe004', planId: 'p001', name: '椭圆机', muscleGroup: '有氧', sets: 1, reps: 30, weight: '—', rpe: 6, dayOfWeek: 2, orderIndex: 1, notes: '分钟，心率130-145' },
  { id: 'pe005', planId: 'p001', name: '哑铃推胸', muscleGroup: '胸部', sets: 4, reps: 12, weight: '16kg', rpe: 8, dayOfWeek: 3, orderIndex: 1, notes: '' },
  { id: 'pe006', planId: 'p001', name: '哑铃划船', muscleGroup: '背部', sets: 4, reps: 12, weight: '18kg', rpe: 8, dayOfWeek: 3, orderIndex: 2, notes: '' },
  { id: 'pe007', planId: 'p001', name: '台阶训练', muscleGroup: '有氧', sets: 1, reps: 25, weight: '—', rpe: 7, dayOfWeek: 4, orderIndex: 1, notes: '分钟' },
  { id: 'pe008', planId: 'p001', name: '坐姿腿屈伸', muscleGroup: '腿部', sets: 4, reps: 15, weight: '27.5kg', rpe: 7, dayOfWeek: 5, orderIndex: 1, notes: '重量+2.5kg' },
  { id: 'pe009', planId: 'p001', name: '绳索夹胸', muscleGroup: '胸部', sets: 3, reps: 15, weight: '15kg', rpe: 8, dayOfWeek: 5, orderIndex: 2, notes: '' },
  { id: 'pe010', planId: 'p001', name: '卷腹', muscleGroup: '核心', sets: 3, reps: 20, weight: '自重', rpe: 7, dayOfWeek: 5, orderIndex: 3, notes: '' },

  { id: 'pe011', planId: 'p002', name: '平板卧推', muscleGroup: '胸部', sets: 5, reps: 8, weight: '45kg', rpe: 8, dayOfWeek: 1, orderIndex: 1, notes: '主项' },
  { id: 'pe012', planId: 'p002', name: '上斜哑铃卧推', muscleGroup: '胸部', sets: 4, reps: 10, weight: '18kg', rpe: 8, dayOfWeek: 1, orderIndex: 2, notes: '角度30°' },
  { id: 'pe013', planId: 'p002', name: '绳索下压', muscleGroup: '三头', sets: 4, reps: 12, weight: '25kg', rpe: 8, dayOfWeek: 1, orderIndex: 3, notes: '' },
  { id: 'pe014', planId: 'p002', name: '俯身哑铃划船', muscleGroup: '背部', sets: 5, reps: 8, weight: '22kg', rpe: 8, dayOfWeek: 3, orderIndex: 1, notes: '主项' },
  { id: 'pe015', planId: 'p002', name: '坐姿划船', muscleGroup: '背部', sets: 4, reps: 10, weight: '50kg', rpe: 8, dayOfWeek: 3, orderIndex: 2, notes: '' },
  { id: 'pe016', planId: 'p002', name: '哑铃弯举', muscleGroup: '二头', sets: 4, reps: 12, weight: '12kg', rpe: 8, dayOfWeek: 3, orderIndex: 3, notes: '' },
  { id: 'pe017', planId: 'p002', name: '窄距卧推', muscleGroup: '三头', sets: 4, reps: 10, weight: '30kg', rpe: 8, dayOfWeek: 5, orderIndex: 1, notes: '' },
  { id: 'pe018', planId: 'p002', name: '双杠臂屈伸', muscleGroup: '胸部/三头', sets: 4, reps: 12, weight: '自重', rpe: 7, dayOfWeek: 5, orderIndex: 2, notes: '' },
  { id: 'pe019', planId: 'p002', name: '侧平举', muscleGroup: '肩部', sets: 4, reps: 15, weight: '6kg', rpe: 7, dayOfWeek: 5, orderIndex: 3, notes: '前束避免发力' },

  { id: 'pe020', planId: 'p003', name: '猫牛式', muscleGroup: '脊柱', sets: 3, reps: 10, weight: '自重', rpe: 4, dayOfWeek: 1, orderIndex: 1, notes: '缓慢呼吸配合' },
  { id: 'pe021', planId: 'p003', name: '死虫式', muscleGroup: '核心', sets: 3, reps: 12, weight: '自重', rpe: 5, dayOfWeek: 1, orderIndex: 2, notes: '腰部贴地' },
  { id: 'pe022', planId: 'p003', name: '鸟狗式', muscleGroup: '核心', sets: 3, reps: 10, weight: '自重', rpe: 5, dayOfWeek: 1, orderIndex: 3, notes: '每侧' },
  { id: 'pe023', planId: 'p003', name: '臀桥', muscleGroup: '臀部', sets: 3, reps: 15, weight: '自重', rpe: 6, dayOfWeek: 3, orderIndex: 1, notes: '顶部挤压2秒' },
  { id: 'pe024', planId: 'p003', name: '侧平板', muscleGroup: '核心', sets: 3, reps: 30, weight: '自重', rpe: 6, dayOfWeek: 3, orderIndex: 2, notes: '秒/侧' },
  { id: 'pe025', planId: 'p003', name: '靠墙静蹲', muscleGroup: '腿部', sets: 3, reps: 45, weight: '自重', rpe: 6, dayOfWeek: 3, orderIndex: 3, notes: '秒，膝盖不超脚尖' },
  { id: 'pe026', planId: 'p003', name: '婴儿式放松', muscleGroup: '拉伸', sets: 2, reps: 60, weight: '自重', rpe: 3, dayOfWeek: 5, orderIndex: 1, notes: '秒' },
  { id: 'pe027', planId: 'p003', name: '四点支撑对侧伸展', muscleGroup: '核心', sets: 3, reps: 10, weight: '自重', rpe: 5, dayOfWeek: 5, orderIndex: 2, notes: '保持躯干稳定' },
  { id: 'pe028', planId: 'p003', name: '弹力带坐姿划船', muscleGroup: '背部', sets: 3, reps: 12, weight: '轻弹力', rpe: 6, dayOfWeek: 5, orderIndex: 3, notes: '胸部挺起' }
];

const records: ClassRecord[] = [
  { id: 'r001', memberId: 'm001', bookingId: 'b001', date: '2026-06-09', duration: 65, completionRate: 92, overallRPE: 7, summary: '训练状态良好，椭圆机心率达标，腿部力量略有提升' },
  { id: 'r002', memberId: 'm001', bookingId: 'b002', date: '2026-06-11', duration: 70, completionRate: 88, overallRPE: 8, summary: '背部训练日，高位下拉重量突破40kg，动作质量好' },
  { id: 'r003', memberId: 'm002', bookingId: 'b004', date: '2026-06-08', duration: 75, completionRate: 95, overallRPE: 8, summary: '胸部训练日，平板卧推PR 45kgx5组，状态爆炸' },
  { id: 'r004', memberId: 'm002', bookingId: 'b005', date: '2026-06-10', duration: 80, completionRate: 90, overallRPE: 8, summary: '背部训练日，划船类动作泵感十足' },
  { id: 'r005', memberId: 'm003', bookingId: 'b007', date: '2026-06-09', duration: 45, completionRate: 100, overallRPE: 5, summary: '康复训练顺利完成，腰部无不适感' },
  { id: 'r006', memberId: 'm003', bookingId: 'b008', date: '2026-06-11', duration: 50, completionRate: 100, overallRPE: 6, summary: '核心稳定性提升，臀桥可加轻重量了' }
];

const recordSets: RecordSet[] = [
  { id: 'rs001', recordId: 'r001', exerciseName: '坐姿腿屈伸', setNumber: 1, actualWeight: 25, actualReps: 15, rpe: 6, completed: true },
  { id: 'rs002', recordId: 'r001', exerciseName: '坐姿腿屈伸', setNumber: 2, actualWeight: 25, actualReps: 15, rpe: 7, completed: true },
  { id: 'rs003', recordId: 'r001', exerciseName: '坐姿腿屈伸', setNumber: 3, actualWeight: 25, actualReps: 15, rpe: 7, completed: true },
  { id: 'rs004', recordId: 'r001', exerciseName: '坐姿腿屈伸', setNumber: 4, actualWeight: 25, actualReps: 14, rpe: 8, completed: true },
  { id: 'rs005', recordId: 'r001', exerciseName: '高位下拉', setNumber: 1, actualWeight: 35, actualReps: 12, rpe: 6, completed: true },
  { id: 'rs006', recordId: 'r001', exerciseName: '高位下拉', setNumber: 2, actualWeight: 37.5, actualReps: 12, rpe: 7, completed: true },
  { id: 'rs007', recordId: 'r001', exerciseName: '高位下拉', setNumber: 3, actualWeight: 40, actualReps: 12, rpe: 8, completed: true },
  { id: 'rs008', recordId: 'r001', exerciseName: '高位下拉', setNumber: 4, actualWeight: 40, actualReps: 10, rpe: 9, completed: true },

  { id: 'rs009', recordId: 'r002', exerciseName: '哑铃推胸', setNumber: 1, actualWeight: 14, actualReps: 12, rpe: 6, completed: true },
  { id: 'rs010', recordId: 'r002', exerciseName: '哑铃推胸', setNumber: 2, actualWeight: 16, actualReps: 12, rpe: 7, completed: true },
  { id: 'rs011', recordId: 'r002', exerciseName: '哑铃推胸', setNumber: 3, actualWeight: 16, actualReps: 11, rpe: 8, completed: true },
  { id: 'rs012', recordId: 'r002', exerciseName: '哑铃推胸', setNumber: 4, actualWeight: 16, actualReps: 10, rpe: 9, completed: true },

  { id: 'rs013', recordId: 'r003', exerciseName: '平板卧推', setNumber: 1, actualWeight: 40, actualReps: 8, rpe: 6, completed: true },
  { id: 'rs014', recordId: 'r003', exerciseName: '平板卧推', setNumber: 2, actualWeight: 42.5, actualReps: 8, rpe: 7, completed: true },
  { id: 'rs015', recordId: 'r003', exerciseName: '平板卧推', setNumber: 3, actualWeight: 45, actualReps: 8, rpe: 8, completed: true },
  { id: 'rs016', recordId: 'r003', exerciseName: '平板卧推', setNumber: 4, actualWeight: 45, actualReps: 8, rpe: 8, completed: true },
  { id: 'rs017', recordId: 'r003', exerciseName: '平板卧推', setNumber: 5, actualWeight: 45, actualReps: 7, rpe: 9, completed: true },

  { id: 'rs018', recordId: 'r005', exerciseName: '猫牛式', setNumber: 1, actualWeight: 0, actualReps: 10, rpe: 4, completed: true },
  { id: 'rs019', recordId: 'r005', exerciseName: '猫牛式', setNumber: 2, actualWeight: 0, actualReps: 10, rpe: 4, completed: true },
  { id: 'rs020', recordId: 'r005', exerciseName: '猫牛式', setNumber: 3, actualWeight: 0, actualReps: 10, rpe: 4, completed: true },
  { id: 'rs021', recordId: 'r005', exerciseName: '死虫式', setNumber: 1, actualWeight: 0, actualReps: 12, rpe: 5, completed: true },
  { id: 'rs022', recordId: 'r005', exerciseName: '死虫式', setNumber: 2, actualWeight: 0, actualReps: 12, rpe: 5, completed: true },
  { id: 'rs023', recordId: 'r005', exerciseName: '死虫式', setNumber: 3, actualWeight: 0, actualReps: 12, rpe: 6, completed: true }
];

const assessments: Assessment[] = [
  { id: 'a001', memberId: 'm001', date: '2026-03-15', height: 178, weight: 88.5, bmi: 27.9, bodyFat: 26.5, muscleMass: 32.8, waist: 96, chest: 102, hips: 104, nextReminder: '2026-04-15' },
  { id: 'a002', memberId: 'm001', date: '2026-04-20', height: 178, weight: 85.2, bmi: 26.9, bodyFat: 24.8, muscleMass: 33.5, waist: 92, chest: 100, hips: 101, nextReminder: '2026-05-20' },
  { id: 'a003', memberId: 'm001', date: '2026-05-25', height: 178, weight: 82.1, bmi: 25.9, bodyFat: 22.8, muscleMass: 34.2, waist: 88, chest: 99, hips: 98, nextReminder: '2026-06-25' },
  { id: 'a004', memberId: 'm001', date: '2026-06-10', height: 178, weight: 80.3, bmi: 25.3, bodyFat: 21.2, muscleMass: 34.8, waist: 86, chest: 98, hips: 96, nextReminder: '2026-07-10' },

  { id: 'a005', memberId: 'm002', date: '2026-04-01', height: 165, weight: 56.2, bmi: 20.6, bodyFat: 22.1, muscleMass: 23.5, waist: 70, chest: 86, hips: 92, nextReminder: '2026-05-01' },
  { id: 'a006', memberId: 'm002', date: '2026-05-05', height: 165, weight: 57.8, bmi: 21.2, bodyFat: 21.0, muscleMass: 24.8, waist: 68, chest: 88, hips: 93, nextReminder: '2026-06-05' },
  { id: 'a007', memberId: 'm002', date: '2026-06-08', height: 165, weight: 59.1, bmi: 21.7, bodyFat: 19.8, muscleMass: 26.0, waist: 66, chest: 90, hips: 94, nextReminder: '2026-07-08' },

  { id: 'a008', memberId: 'm003', date: '2026-02-20', height: 172, weight: 76.8, bmi: 26.0, bodyFat: 25.2, muscleMass: 29.2, waist: 90, chest: 96, hips: 98, nextReminder: '2026-03-20' },
  { id: 'a009', memberId: 'm003', date: '2026-03-25', height: 172, weight: 76.0, bmi: 25.7, bodyFat: 24.5, muscleMass: 29.5, waist: 89, chest: 96, hips: 97, nextReminder: '2026-04-25' },
  { id: 'a010', memberId: 'm003', date: '2026-04-28', height: 172, weight: 75.2, bmi: 25.4, bodyFat: 23.8, muscleMass: 29.8, waist: 88, chest: 95, hips: 96, nextReminder: '2026-05-28' },
  { id: 'a011', memberId: 'm003', date: '2026-05-30', height: 172, weight: 74.5, bmi: 25.2, bodyFat: 23.0, muscleMass: 30.2, waist: 86, chest: 95, hips: 95, nextReminder: '2026-06-30' }
];

const bookings: Booking[] = [
  { id: 'b001', memberId: 'm001', date: '2026-06-09', startTime: '09:00', endTime: '10:15', status: '已完成', isMakeup: false, makeupFor: '', notes: '' },
  { id: 'b002', memberId: 'm001', date: '2026-06-11', startTime: '18:30', endTime: '19:45', status: '已完成', isMakeup: false, makeupFor: '', notes: '' },
  { id: 'b003', memberId: 'm001', date: '2026-06-13', startTime: '09:00', endTime: '10:15', status: '待上课', isMakeup: false, makeupFor: '', notes: '腿部+有氧' },
  { id: 'b004', memberId: 'm002', date: '2026-06-08', startTime: '14:00', endTime: '15:30', status: '已完成', isMakeup: false, makeupFor: '', notes: '胸部训练日' },
  { id: 'b005', memberId: 'm002', date: '2026-06-10', startTime: '14:00', endTime: '15:30', status: '已完成', isMakeup: false, makeupFor: '', notes: '背部训练日' },
  { id: 'b006', memberId: 'm002', date: '2026-06-12', startTime: '14:00', endTime: '15:30', status: '进行中', isMakeup: false, makeupFor: '', notes: '三头/肩部日' },
  { id: 'b007', memberId: 'm003', date: '2026-06-09', startTime: '10:30', endTime: '11:15', status: '已完成', isMakeup: false, makeupFor: '', notes: '' },
  { id: 'b008', memberId: 'm003', date: '2026-06-11', startTime: '10:30', endTime: '11:20', status: '已完成', isMakeup: false, makeupFor: '', notes: '' },
  { id: 'b009', memberId: 'm003', date: '2026-06-13', startTime: '10:30', endTime: '11:15', status: '待上课', isMakeup: false, makeupFor: '', notes: '康复日' },
  { id: 'b010', memberId: 'm001', date: '2026-06-15', startTime: '18:30', endTime: '19:45', status: '待上课', isMakeup: false, makeupFor: '', notes: '周一训练' },
  { id: 'b011', memberId: 'm002', date: '2026-06-15', startTime: '14:00', endTime: '15:30', status: '待上课', isMakeup: false, makeupFor: '', notes: '' },
  { id: 'b012', memberId: 'm003', date: '2026-06-16', startTime: '10:30', endTime: '11:15', status: '待上课', isMakeup: false, makeupFor: '', notes: '' },
  { id: 'b013', memberId: 'm001', date: '2026-06-17', startTime: '09:00', endTime: '10:15', status: '待上课', isMakeup: false, makeupFor: '', notes: '' },
  { id: 'b014', memberId: 'm002', date: '2026-06-17', startTime: '14:00', endTime: '15:30', status: '请假', isMakeup: false, makeupFor: '', notes: '出差请假，申请后补' },
  { id: 'b015', memberId: 'm001', date: '2026-06-18', startTime: '18:30', endTime: '19:45', status: '待上课', isMakeup: true, makeupFor: 'b014', notes: '补课安排' },
  { id: 'b016', memberId: 'm003', date: '2026-06-18', startTime: '10:30', endTime: '11:15', status: '待上课', isMakeup: false, makeupFor: '', notes: '' },
  { id: 'b017', memberId: 'm002', date: '2026-06-19', startTime: '14:00', endTime: '15:30', status: '冲突', isMakeup: false, makeupFor: '', notes: '与其他教练课程时间重叠，需调整' },
  { id: 'b018', memberId: 'm001', date: '2026-06-20', startTime: '09:00', endTime: '10:15', status: '待上课', isMakeup: false, makeupFor: '', notes: '周末训练' },
  { id: 'b019', memberId: 'm003', date: '2026-06-20', startTime: '10:30', endTime: '11:15', status: '待上课', isMakeup: false, makeupFor: '', notes: '' },
  { id: 'b020', memberId: 'm002', date: '2026-06-22', startTime: '14:00', endTime: '15:30', status: '待上课', isMakeup: true, makeupFor: 'b014', notes: '补6月17日请假的课' }
];

const photos: Photo[] = [];

const templates: PlanTemplate[] = [
  { id: 't001', name: '全身燃脂模板', category: '减脂', description: '45分钟全身循环训练，适合减脂人群，心率区间控制在最大心率的65%-80%' },
  { id: 't002', name: '上肢力量模板', category: '增肌', description: '推拉分化上肢训练，重点发展胸背肩臂，适合有基础的增肌人群' }
];

const templateExercises: TemplateExercise[] = [
  { id: 'te001', templateId: 't001', name: '开合跳', muscleGroup: '全身热身', sets: 1, reps: 60, weight: '自重', rpe: 5, dayOfWeek: 1 },
  { id: 'te002', templateId: 't001', name: '壶铃摆动', muscleGroup: '全身', sets: 4, reps: 15, weight: '16kg', rpe: 8, dayOfWeek: 1 },
  { id: 'te003', templateId: 't001', name: '俯卧撑', muscleGroup: '胸部', sets: 4, reps: 12, weight: '自重', rpe: 7, dayOfWeek: 1 },
  { id: 'te004', templateId: 't001', name: '徒手深蹲', muscleGroup: '腿部', sets: 4, reps: 15, weight: '自重', rpe: 7, dayOfWeek: 1 },
  { id: 'te005', templateId: 't001', name: '划船机', muscleGroup: '有氧', sets: 1, reps: 10, weight: '—', rpe: 7, dayOfWeek: 1 },
  { id: 'te006', templateId: 't001', name: '波比跳', muscleGroup: '全身', sets: 3, reps: 10, weight: '自重', rpe: 9, dayOfWeek: 1 },
  { id: 'te007', templateId: 't001', name: '平板支撑', muscleGroup: '核心', sets: 3, reps: 45, weight: '自重', rpe: 7, dayOfWeek: 1 },

  { id: 'te008', templateId: 't002', name: '平板卧推', muscleGroup: '胸部', sets: 5, reps: 8, weight: '渐进', rpe: 8, dayOfWeek: 1 },
  { id: 'te009', templateId: 't002', name: '上斜哑铃卧推', muscleGroup: '胸部', sets: 4, reps: 10, weight: '渐进', rpe: 8, dayOfWeek: 1 },
  { id: 'te010', templateId: 't002', name: '双杠臂屈伸', muscleGroup: '胸部/三头', sets: 4, reps: 12, weight: '自重', rpe: 7, dayOfWeek: 1 },
  { id: 'te011', templateId: 't002', name: '哑铃侧平举', muscleGroup: '肩部', sets: 4, reps: 15, weight: '轻重量', rpe: 7, dayOfWeek: 1 },
  { id: 'te012', templateId: 't002', name: '绳索下压', muscleGroup: '三头', sets: 4, reps: 12, weight: '渐进', rpe: 8, dayOfWeek: 1 },
  { id: 'te013', templateId: 't002', name: '俯身哑铃划船', muscleGroup: '背部', sets: 5, reps: 8, weight: '渐进', rpe: 8, dayOfWeek: 2 },
  { id: 'te014', templateId: 't002', name: '高位下拉', muscleGroup: '背部', sets: 4, reps: 10, weight: '渐进', rpe: 8, dayOfWeek: 2 },
  { id: 'te015', templateId: 't002', name: '坐姿划船', muscleGroup: '背部', sets: 4, reps: 10, weight: '渐进', rpe: 8, dayOfWeek: 2 },
  { id: 'te016', templateId: 't002', name: '哑铃弯举', muscleGroup: '二头', sets: 4, reps: 12, weight: '渐进', rpe: 8, dayOfWeek: 2 },
  { id: 'te017', templateId: 't002', name: '锤式弯举', muscleGroup: '二头/前臂', sets: 3, reps: 12, weight: '渐进', rpe: 7, dayOfWeek: 2 }
];

export const seedData: SeedData = {
  members,
  plans,
  planExercises,
  records,
  recordSets,
  assessments,
  bookings,
  photos,
  templates,
  templateExercises
};

export const generateId = uid;
