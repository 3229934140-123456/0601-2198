import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/date';
import { useAppStore } from '@/store/useAppStore';

interface MonthViewProps {
  onDateClick: (date: string) => void;
}

const statusColors: Record<string, { bg: string; text: string; border?: string }> = {
  '已完成': { bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
  '待确认': { bg: 'bg-blue-500/20', text: 'text-blue-400' },
  '待上课': { bg: 'bg-blue-500/20', text: 'text-blue-400' },
  '请假': { bg: 'bg-slate-600/50', text: 'text-yellow-400' },
  '已取消': { bg: 'bg-slate-700/50', text: 'text-slate-400' },
  'scheduled': { bg: 'bg-blue-500/20', text: 'text-blue-400' },
  'completed': { bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
  'cancelled': { bg: 'bg-slate-700/50', text: 'text-slate-400' },
  'leave': { bg: 'bg-slate-600/50', text: 'text-yellow-400' },
  'rescheduled': { bg: 'bg-purple-500/20', text: 'text-purple-400' },
};

export default function MonthView({ onDateClick }: MonthViewProps) {
  const bookings = useAppStore((s) => s.bookings);
  const members = useAppStore((s) => s.members);
  const checkConflicts = useAppStore((s) => s.checkConflicts);
  const currentDate = useAppStore((s) => s.currentDate);

  const [viewDate, setViewDate] = useState(() => {
    const d = new Date(currentDate);
    d.setDate(1);
    return d;
  });

  const today = formatDate(new Date(), 'YYYY-MM-DD');

  const weeks = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDay = firstDay.getDay();
    const startDate = new Date(year, month, 1 - startDay);
    const result: Date[][] = [];
    for (let w = 0; w < 6; w++) {
      const week: Date[] = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + w * 7 + d);
        week.push(date);
      }
      result.push(week);
    }
    return result;
  }, [viewDate]);

  const prevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const getBookingsForDate = (dateStr: string) => {
    return bookings.filter((b) => b.date === dateStr && b.status !== '已取消' && b.status !== 'cancelled');
  };

  const hasConflict = (dateStr: string) => {
    const dayBookings = getBookingsForDate(dateStr).filter((b) => b.status !== '请假' && b.status !== 'leave');
    for (const b of dayBookings) {
      const conflicts = checkConflicts(b.date, b.startTime, b.endTime, b.id);
      if (conflicts.length > 0) return true;
    }
    return false;
  };

  const getMemberName = (memberId: string) => {
    const m = members.find((x) => x.id === memberId);
    return m?.name?.slice(0, 2) || '未知';
  };

  const getStatusStyle = (status: string) => {
    return statusColors[status] || { bg: 'bg-slate-600/50', text: 'text-slate-300' };
  };

  return (
    <div className="glass rounded-xl border border-slate-800/50 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-800/50">
        <button
          onClick={prevMonth}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-300 hover:bg-slate-700/50 transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-lg font-semibold text-slate-100">
          {viewDate.getFullYear()}年{viewDate.getMonth() + 1}月
        </div>
        <button
          onClick={nextMonth}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-300 hover:bg-slate-700/50 transition"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-800/50">
        {['日', '一', '二', '三', '四', '五', '六'].map((day, i) => (
          <div
            key={day}
            className={cn(
              'py-3 text-center text-sm font-medium',
              i === 0 || i === 6 ? 'text-red-400/80' : 'text-slate-400'
            )}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {weeks.flat().map((date, idx) => {
          const dateStr = formatDate(date, 'YYYY-MM-DD');
          const isCurrentMonth = date.getMonth() === viewDate.getMonth();
          const isToday = dateStr === today;
          const dayBookings = getBookingsForDate(dateStr);
          const conflict = hasConflict(dateStr);

          return (
            <button
              key={idx}
              onClick={() => onDateClick(dateStr)}
              className={cn(
                'min-h-[110px] p-2 border-b border-r border-slate-800/30 text-left transition hover:bg-slate-700/30 relative',
                !isCurrentMonth && 'bg-slate-800/20',
                isToday && 'ring-2 ring-red-500 ring-inset z-10'
              )}
            >
              <div className="flex items-start justify-between mb-1">
                <span
                  className={cn(
                    'text-sm font-medium',
                    !isCurrentMonth && 'text-slate-600',
                    isCurrentMonth && !isToday && (date.getDay() === 0 || date.getDay() === 6)
                      ? 'text-red-400/80'
                      : isCurrentMonth && !isToday
                      ? 'text-slate-300'
                      : '',
                    isToday && 'text-red-400 font-bold'
                  )}
                >
                  {date.getDate()}
                </span>
                {dayBookings.length > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-medium">
                    {dayBookings.length}
                  </span>
                )}
              </div>
              <div className="space-y-1">
                {dayBookings.slice(0, 3).map((b) => {
                  const style = getStatusStyle(b.status);
                  return (
                    <div
                      key={b.id}
                      className={cn(
                        'text-[11px] px-1.5 py-0.5 rounded truncate',
                        style.bg,
                        style.text,
                        conflict && b.status !== '请假' && b.status !== 'leave' && 'ring-1 ring-red-500/70'
                      )}
                    >
                      {getMemberName(b.memberId)} {b.startTime}
                    </div>
                  );
                })}
                {dayBookings.length > 3 && (
                  <div className="text-[10px] text-slate-500">+{dayBookings.length - 3} 更多</div>
                )}
              </div>
              {conflict && (
                <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
