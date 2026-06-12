import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Edit2,
  Trash2,
  CalendarDays,
  Clock,
  AlertTriangle,
  Dumbbell,
  ClipboardList,
  Scale,
  User
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAppStore } from '@/store/useAppStore';

interface MemberCardProps {
  member: any;
  onEdit?: (member: any) => void;
  onDelete?: (id: string) => void;
}

const goalColors: Record<string, any> = {
  减脂: 'danger',
  增肌: 'success',
  康复: 'info',
  塑形: 'warning'
};

const muscleGroupColors: Record<string, string> = {
  胸部: 'border-rose-500',
  背部: 'border-emerald-500',
  腿部: 'border-blue-500',
  肩部: 'border-violet-500',
  核心: 'border-amber-500',
  有氧: 'border-cyan-500'
};

export default function MemberCard({ member, onEdit, onDelete }: MemberCardProps) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const setCurrentMemberId = useAppStore((s) => s.setCurrentMemberId);

  const initial = member.name.charAt(0);
  const hasForbidden = member.contraindications && member.contraindications.length > 0;
  const genderStyle =
    member.gender === '女'
      ? 'bg-pink-500/20 text-pink-400 border-pink-500/30'
      : 'bg-blue-500/20 text-blue-400 border-blue-500/30';

  const handleQuickAction = (route: string) => {
    setCurrentMemberId(member.id);
    navigate(route);
  };

  return (
    <Card
      className="group relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              {initial}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-100">{member.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${genderStyle}`}>
                  {member.gender} · {member.age}岁
                </span>
              </div>
              <Badge variant={goalColors[member.goal] || 'default'} className="mt-1">
                {member.goal}
              </Badge>
            </div>
          </div>
          {hasForbidden && (
            <div className="relative" title={member.contraindications}>
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
          )}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-slate-400">
            <CalendarDays className="w-4 h-4" />
            <span>入会: {member.joinDate}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Clock className="w-4 h-4" />
            <span>最近训练: {member.lastTrainingDate || '暂无记录'}</span>
          </div>
        </div>

        <div
          className={`flex items-center justify-center gap-3 pt-3 border-t border-slate-800/50 transition-all duration-300 ${
            hovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          <Button
            variant="icon"
            size="sm"
            onClick={() => handleQuickAction('/plans')}
            title="训练计划"
          >
            <Dumbbell className="w-4 h-4" />
          </Button>
          <Button
            variant="icon"
            size="sm"
            onClick={() => handleQuickAction('/records')}
            title="课后记录"
          >
            <ClipboardList className="w-4 h-4" />
          </Button>
          <Button
            variant="icon"
            size="sm"
            onClick={() => handleQuickAction('/assessments')}
            title="体测对比"
          >
            <Scale className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit?.(member)}
            className="h-8 px-3"
          >
            <Edit2 className="w-4 h-4" />
            编辑
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => onDelete?.(member.id)}
            className="h-8 px-3"
          >
            <Trash2 className="w-4 h-4" />
            删除
          </Button>
        </div>
      </div>
    </Card>
  );
}
