import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, User, Trash2, XCircle, Edit3, FileText, AlertCircle, MoreVertical, Phone, Target } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { Booking } from '@/types';

interface Props {
  booking: Booking;
  showActions?: boolean;
  activeMenu: string | null;
  onMenuToggle: (id: string | null) => void;
  onEdit: (b: Booking) => void;
  onCancel: (id: string) => void;
  onDelete: (id: string) => void;
  onMarkLeave: (b: Booking) => void;
  onClick?: () => void;
}

const statusBadge: Record<string, string> = {
  '已完成': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  '待确认': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  '待上课': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  '请假': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  '已取消': 'bg-slate-700/50 text-slate-400 border-slate-600/30',
  'scheduled': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'completed': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'cancelled': 'bg-slate-700/50 text-slate-400 border-slate-600/30',
  'leave': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  'rescheduled': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

export const BookingCard = memo(function BookingCard({
  booking, showActions = true, activeMenu, onMenuToggle,
  onEdit, onCancel, onDelete, onMarkLeave, onClick
}: Props) {
  const navigate = useNavigate();
  const members = useAppStore((s) => s.members);
  const checkConflicts = useAppStore((s) => s.checkConflicts);
  const setCurrentMemberId = useAppStore((s) => s.setCurrentMemberId);

  const member = members.find((m) => m.id === booking.memberId);
  const conflict = checkConflicts(booking.date, booking.startTime, booking.endTime, booking.id).length > 0;

  const viewMember = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (member) {
      setCurrentMemberId(member.id);
      navigate('/members');
    }
  };

  return (
    <div
      className={cn(
        'relative rounded-lg border p-3 transition',
        conflict ? 'border-red-500/50 bg-red-500/10' : 'border-slate-700/50 bg-slate-800/30 hover:border-slate-600/50 hover:bg-slate-800/50'
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/30 to-orange-500/30 flex items-center justify-center flex-shrink-0 border border-slate-700/50">
            <User className="w-5 h-5 text-slate-300" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <button className="font-medium text-slate-100 hover:text-blue-400 transition truncate text-left" onClick={viewMember}>
                {member?.name || '未知会员'}
              </button>
              {booking.isMakeup && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30 flex-shrink-0">补课</span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
              <Clock className="w-3 h-3" />
              <span>{booking.startTime} - {booking.endTime}</span>
            </div>
          </div>
        </div>

        {showActions && (
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition"
              onClick={() => onMenuToggle(activeMenu === booking.id ? null : booking.id)}
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {activeMenu === booking.id && (
              <div className="absolute right-0 top-8 z-20 w-36 rounded-lg border border-slate-700/80 bg-slate-800 shadow-xl overflow-hidden">
                <button className="w-full px-3 py-2 text-left text-xs text-slate-300 hover:bg-slate-700/50 flex items-center gap-2" onClick={() => onEdit(booking)}>
                  <Edit3 className="w-3.5 h-3.5" /> 编辑
                </button>
                <button className="w-full px-3 py-2 text-left text-xs text-yellow-400 hover:bg-slate-700/50 flex items-center gap-2" onClick={() => onMarkLeave(booking)}>
                  <FileText className="w-3.5 h-3.5" /> 请假
                </button>
                <button className="w-full px-3 py-2 text-left text-xs text-orange-400 hover:bg-slate-700/50 flex items-center gap-2" onClick={() => onCancel(booking.id)}>
                  <XCircle className="w-3.5 h-3.5" /> 取消
                </button>
                <button className="w-full px-3 py-2 text-left text-xs text-red-400 hover:bg-slate-700/50 flex items-center gap-2 border-t border-slate-700/50" onClick={() => onDelete(booking.id)}>
                  <Trash2 className="w-3.5 h-3.5" /> 删除
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mt-2 flex-wrap">
        <span className={cn('text-[11px] px-2 py-0.5 rounded-full border', statusBadge[booking.status] || 'bg-slate-700/50 text-slate-400 border-slate-600/30')}>
          {booking.status}
        </span>
        {conflict && (
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> 冲突
          </span>
        )}
      </div>

      {booking.notes ? (
        <div className="text-xs text-slate-500 mt-2 border-t border-slate-700/30 pt-2 line-clamp-2">
          {booking.notes}
        </div>
      ) : null}
    </div>
  );
});

export function MemberInfoCard({ memberId }: { memberId: string }) {
  const navigate = useNavigate();
  const members = useAppStore((s) => s.members);
  const setCurrentMemberId = useAppStore((s) => s.setCurrentMemberId);
  const member = members.find((m) => m.id === memberId);
  if (!member) return null;

  return (
    <div className="mt-3 rounded-lg border border-slate-700/50 bg-slate-800/30 p-4 space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500/40 to-orange-500/40 flex items-center justify-center border border-slate-600/50">
          <User className="w-6 h-6 text-slate-200" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-slate-100 truncate">{member.name}</div>
          <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
            <Target className="w-3 h-3" />
            {member.goal || '未设置目标'}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-slate-400"><Phone className="w-3 h-3" />{member.phone || '未设置'}</div>
        <div className="flex items-center gap-1.5 text-slate-400"><Target className="w-3 h-3" />{member.gender} · {member.age}岁</div>
      </div>
      <button
        className="w-full h-8 text-xs rounded-lg border border-slate-700/50 text-slate-300 hover:bg-slate-700/50 transition flex items-center justify-center gap-1.5"
        onClick={() => { setCurrentMemberId(member.id); navigate('/members'); }}
      >
        查看会员详情
      </button>
    </div>
  );
}
