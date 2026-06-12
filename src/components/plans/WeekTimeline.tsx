import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import ExerciseCard from './ExerciseCard';

interface WeekTimelineProps {
  planId: string;
  exercises: any[];
  startDate?: string;
  onAddExercise: (dayOfWeek: number) => void;
  onEditExercise: (exercise: any) => void;
  onDeleteExercise: (id: string) => void;
}

const weekDays = [
  { key: 1, label: '周一', short: '一' },
  { key: 2, label: '周二', short: '二' },
  { key: 3, label: '周三', short: '三' },
  { key: 4, label: '周四', short: '四' },
  { key: 5, label: '周五', short: '五' },
  { key: 6, label: '周六', short: '六' },
  { key: 7, label: '周日', short: '日' }
];

function addDays(dateStr: string, days: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default function WeekTimeline({
  planId,
  exercises,
  startDate,
  onAddExercise,
  onEditExercise,
  onDeleteExercise
}: WeekTimelineProps) {
  const baseDate = startDate || new Date().toISOString().split('T')[0];
  const baseD = new Date(baseDate);
  const dayOfWeek = baseD.getDay() === 0 ? 7 : baseD.getDay();
  const mondayDate = addDays(baseDate, -(dayOfWeek - 1));

  const exercisesByDay: Record<number, any[]> = {};
  for (let i = 1; i <= 7; i++) exercisesByDay[i] = [];
  exercises.forEach((ex) => {
    const day = ex.dayOfWeek;
    if (day >= 1 && day <= 7) {
      exercisesByDay[day].push(ex);
    }
  });
  Object.keys(exercisesByDay).forEach((k) => {
    exercisesByDay[Number(k)].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  });

  return (
    <div className="glass border border-slate-800/50 rounded-xl overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-800/50">
        {weekDays.map((day, idx) => {
          const dateStr = addDays(mondayDate, idx);
          const todayStr = new Date().toISOString().split('T')[0];
          const isToday = dateStr === todayStr;
          return (
            <div
              key={day.key}
              className={`p-3 text-center border-r border-slate-800/50 last:border-r-0 ${
                isToday ? 'bg-gradient-to-b from-blue-500/10 to-transparent' : ''
              }`}
            >
              <div className="text-xs text-slate-400">{day.label}</div>
              <div
                className={`mt-1 text-lg font-bold ${
                  isToday ? 'text-blue-400' : 'text-slate-200'
                }`}
              >
                {formatDate(dateStr)}
              </div>
              {isToday && (
                <div className="mt-1 inline-block w-1.5 h-1.5 rounded-full bg-blue-400" />
              )}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-7 min-h-[400px]">
        {weekDays.map((day, idx) => (
          <div
            key={day.key}
            className="border-r border-slate-800/50 last:border-r-0 p-2 flex flex-col gap-2 min-h-[400px] relative group/day"
          >
            <div className="flex-1 space-y-2">
              {exercisesByDay[day.key].map((ex) => (
                <div
                  key={ex.id}
                  className="transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <ExerciseCard
                    exercise={ex}
                    onEdit={onEditExercise}
                    onDelete={onDeleteExercise}
                    draggable
                  />
                </div>
              ))}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAddExercise(day.key)}
              className="w-full h-9 border border-dashed border-slate-700/50 text-slate-500 hover:text-slate-300 hover:border-slate-600 mt-2 opacity-0 group-hover/day:opacity-100 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              添加动作
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
