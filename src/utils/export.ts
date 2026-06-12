import type { Member, TrainingPlan, ClassRecord, Assessment, RecordSet } from '../types';

interface Store {
  members: Member[];
  trainingPlans: TrainingPlan[];
  classRecords: ClassRecord[];
  assessments: Assessment[];
  recordSets: RecordSet[];
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToJSON<T>(data: T, filename: string = 'data.json'): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  triggerDownload(blob, filename);
}

export function exportMemberSummaryToCSV(memberId: string, store: Store): void {
  const member = store.members.find(m => m.id === memberId);
  if (!member) return;

  const memberPlans = store.trainingPlans.filter(p => p.memberId === memberId);
  const memberRecords = store.classRecords.filter(r => r.memberId === memberId);
  const memberAssessments = store.assessments.filter(a => a.memberId === memberId);

  const lastTrainingDate = memberRecords.length > 0
    ? memberRecords.reduce((latest, r) => r.date > latest ? r.date : latest, memberRecords[0].date)
    : '';

  const lines: string[] = [];

  lines.push('会员训练摘要');
  lines.push('');
  lines.push(`会员姓名,${member.name}`);
  lines.push(`性别,${member.gender}`);
  lines.push(`年龄,${member.age}`);
  lines.push(`身高(cm),${member.height ?? ''}`);
  lines.push(`体重(kg),${member.weight ?? ''}`);
  lines.push(`训练目标,${member.goal}`);
  lines.push(`入会日期,${member.joinDate}`);
  lines.push(`最近训练日期,${lastTrainingDate}`);
  lines.push('');

  lines.push('训练记录明细');
  lines.push('日期,时长(分钟),完成度(%),整体RPE,总组数,完成组数,平均RPE,训练总结');
  memberRecords
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach(record => {
      const sets = store.recordSets.filter(rs => rs.recordId === record.id);
      const totalSets = sets.length;
      const completedSets = sets.filter(s => s.completed).length;
      const rpeValues = sets.filter(s => s.rpe !== undefined).map(s => s.rpe as number);
      const avgRpe = rpeValues.length > 0 ? (rpeValues.reduce((a, b) => a + b, 0) / rpeValues.length).toFixed(1) : '';
      lines.push([
        record.date,
        record.duration,
        record.completionRate,
        record.overallRPE,
        totalSets,
        completedSets,
        avgRpe,
        (record.summary ?? '').replace(/,/g, '，')
      ].join(','));
    });
  lines.push('');

  lines.push('体测数据明细');
  lines.push('日期,身高(cm),体重(kg),BMI,体脂率(%),肌肉量(kg),腰围(cm),胸围(cm),臀围(cm),下次体测');
  memberAssessments
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach(a => {
      lines.push([
        a.date,
        a.height ?? '',
        a.weight ?? '',
        a.bmi ?? '',
        a.bodyFat ?? '',
        a.muscleMass ?? '',
        a.waist ?? '',
        a.chest ?? '',
        a.hips ?? '',
        a.nextReminder ?? ''
      ].join(','));
    });
  lines.push('');

  lines.push('训练计划数量');
  lines.push(String(memberPlans.length));
  lines.push('总训练记录数');
  lines.push(String(memberRecords.length));
  lines.push('总体测次数');
  lines.push(String(memberAssessments.length));

  const csv = '\uFEFF' + lines.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const filename = `${member.name}-训练摘要-${new Date().toISOString().split('T')[0]}.csv`;
  triggerDownload(blob, filename);
}
