import { Edit2, Trash2, GripVertical } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface ExerciseCardProps {
  exercise: any;
  onEdit?: (exercise: any) => void;
  onDelete?: (id: string) => void;
  draggable?: boolean;
}

const muscleColors: Record<string, { border: string; badge: string }> = {
  胸部: { border: 'border-l-rose-500', badge: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
  背部: { border: 'border-l-emerald-500', badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  腿部: { border: 'border-l-blue-500', badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  肩部: { border: 'border-l-violet-500', badge: 'bg-violet-500/20 text-violet-400 border-violet-500/30' },
  核心: { border: 'border-l-amber-500', badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  有氧: { border: 'border-l-cyan-500', badge: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
  手臂: { border: 'border-l-pink-500', badge: 'bg-pink-500/20 text-pink-400 border-pink-500/30' },
  全身: { border: 'border-l-indigo-500', badge: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' },
  脊柱: { border: 'border-l-teal-500', badge: 'bg-teal-500/20 text-teal-400 border-teal-500/30' },
  臀部: { border: 'border-l-fuchsia-500', badge: 'bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500/30' },
  拉伸: { border: 'border-l-slate-400', badge: 'bg-slate-500/20 text-slate-300 border-slate-500/30' }
};

const getColors = (muscle: string) => {
  for (const key of Object.keys(muscleColors)) {
    if (muscle.includes(key)) return muscleColors[key];
  }
  return muscleColors['全身'];
};

export default function ExerciseCard({ exercise, onEdit, onDelete, draggable }: ExerciseCardProps) {
  const colors = getColors(exercise.muscleGroup);
  const rpePercent = Math.min(100, (exercise.rpe / 10) * 100);

  return (
    <Card
      className={`border-l-4 ${colors.border} cursor-pointer hover:shadow-lg transition-all duration-200 group`}
      onClick={() => onEdit?.(exercise)}
    >
      <div className="p-3 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 flex-1 min-w-0">
            {draggable && (
              <GripVertical className="w-4 h-4 text-slate-500 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" />
            )}
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-slate-100 text-sm truncate">{exercise.name}</h4>
              <Badge variant="default" className={`mt-1 !border ${colors.badge}`}>
                {exercise.muscleGroup}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="icon"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.(exercise);
              }}
              className="w-7 h-7"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="icon"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(exercise.id);
              }}
              className="w-7 h-7 hover:!bg-red-500/20 hover:!text-red-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-medium border border-blue-500/30">
            {exercise.sets} × {exercise.reps}
          </span>
          {exercise.weight && (
            <span className="text-xs text-slate-400">{exercise.weight}</span>
          )}
        </div>

        {exercise.rpe > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">强度 RPE</span>
              <span className="text-slate-300 font-medium">{exercise.rpe}/10</span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 transition-all duration-300"
                style={{ width: `${rpePercent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
