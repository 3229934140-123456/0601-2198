import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/date';
import { useAppStore } from '@/store/useAppStore';
import type { Booking } from '@/types';

interface WeekViewProps {
  onSlotClick: (date: string, time: string) => void;
  onBookingClick: (booking: Booking) => void;
}

const HOURS = Array.from({ length: 13 }, (_, i) => i + 9);
const HOUR_HEIGHT = 60;

const statusStyles: Record<string, string> = {
  '已完成': 'bg-emerald-500/30 border-emerald-500/60 text-emerald-300',
  '待确认': 'bg-blue-500/30 border-blue-500/60 text-blue-300',
  '待上课': 'bg-blue-500/30 border-blue-500/60 text-blue-300',
  '请假': 'bg-slate-700/60 border-slate-500/60 text-yellow-400',
  '已取消': 'bg-slate-800/60 border-slate-600/40 text-slate-500',
  'scheduled': 'bg-blue-500/30 border-blue-500/60 text-blue-300',
  'completed': 'bg-emerald-500/30 border-emerald-500/60 text-emerald-300',
  'cancelled': 'bg-slate-800/60 border-slate-600/40 text-slate-500',
  'leave': 'bg-slate-700/60 border-slate-500/60 text-yellow-400',
  'rescheduled': 'bg-purple-500/30 border-purple-500/60 text-purple-300',
};

export default function WeekView({ onSlotClick, onBookingClick }: WeekViewProps) {
  const bookings = useAppStore((s) => s.bookings);
  const members = useAppStore((s) => s.members);
  const checkConflicts = useAppStore((s) => s.checkConflicts);
  const currentDate = useAppStore((s) => s.currentDate);

  const [weekOffset, setWeekOffset] = useState(0);
  const [hoveredBooking, setHoveredBooking] = useState<string | null>(null);

  const weekDates = useMemo(() => {
    const base = new Date(currentDate);
    base.setDate(base.getDate() + weekOffset * 7);
    const day = base.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(base);
    monday.setDate(base.getDate() + diff);
    monday.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }, [currentDate, weekOffset]);

  const today = formatDate(new Date(), 'YYYY-MM-DD');

  const getMemberName = (memberId: string) => {
    const m = members.find((x) => x.id === memberId);
    return m?.name || '未知';
  };

  const timeToMinutes = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };

  const getBookingsForColumn = (dateStr: string) => {
    return bookings.filter((b) => b.date === dateStr && b.status !== '已取消' && b.status !== 'cancelled');
  };

  const getBookingStyle = (b: Booking) => {
    const startMin = timeToMinutes(b.startTime) - 9 * 60;
    const endMin = timeToMinutes(b.endTime) - 9 * 60;
    const top = (startMin / 60) * HOUR_HEIGHT;
    const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 32);
    return { top: `${top}px`, height: `${height}px` };
  };

  const isConflict = (b: Booking) => {
    return checkConflicts(b.date, b.startTime, b.endTime, b.id).length > 0;
  };

  const weekStart = formatDate(weekDates[0], 'MM月DD日');
  const weekEnd = formatDate(weekDates[6], 'MM月DD日');
  const year = weekDates[0].getFullYear();

  return (
    <div className="glass rounded-xl border border-slate-800/50 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-800/50">
        <button
          onClick={() => setWeekOffset((o) => o - 1)}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-300 hover:bg-slate-700/50 transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-lg font-semibold text-slate-100">
          {year}年 {weekStart} - {weekEnd}
        </div>
        <button
          onClick={() => setWeekOffset((o) => o + 1)}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-300 hover:bg-slate-700/50 transition"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex overflow-x-auto">
        <div className="w-16 flex-shrink-0 border-r border-slate-800/50">
          <div className="h-14 border-b border-slate-800/50" />
          {HOURS.map((h) => (
            <div
              key={h}
              className="text-xs text-slate-500 text-right pr-2 pt-0.5 border-b border-slate-800/30"
              style={{ height: `${HOUR_HEIGHT}px` }}
            >
              {h}:00
            </div>
          ))}
        </div>

        <div className="flex-1 grid grid-cols-7 min-w-[700px]">
          {weekDates.map((date, colIdx) => {
            const dateStr = formatDate(date, 'YYYY-MM-DD');
            const isToday = dateStr === today;
            const dayBookings = getBookingsForColumn(dateStr);

            return (
              <div key={colIdx} className="relative border-r border-slate-800/30 last:border-r-0">
                <div
                  className={cn(
                    'h-14 border-b border-slate-800/50 flex flex-col items-center justify-center',
                    isToday && 'bg-blue-500/10'
                  )}
                >
                  <div className={cn('text-xs', colIdx === 5 || colIdx === 6 ? 'text-red-400/70' : 'text-slate-500')}>
                    {['一', '二', '三', '四', '五', '六', '日'][colIdx]}
                  </div>
                  <div
                    className={cn(
                      'text-base font-semibold',
                      isToday && 'text-blue-400',
                      !isToday && (colIdx === 5 || colIdx === 6) ? 'text-red-400/80' : 'text-slate-200'
                    )}
                  >
                    {date.getDate()}
                  </div>
                </div>

                <div className="relative" style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}>
                  {HOURS.map((_, hIdx) => (
                    <div
                      key={hIdx}
                      className="absolute inset-x-0 border-b border-slate-800/20 hover:bg-slate-700/20 cursor-pointer transition"
                      style={{ top: `${hIdx * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                      onClick={() => onSlotClick(dateStr, `${String(hIdx + 9).padStart(2, '0')}:00`)}
                    />
                  ))}

                  {dayBookings.map((b) => {
                    const style = getBookingStyle(b);
                    const conflict = isConflict(b);
                    const memberName = getMemberName(b.memberId);

                    return (
                      <div
                        key={b.id}
                        className={cn(
                          'absolute left-1 right-1 rounded-md border-l-4 px-2 py-1 cursor-pointer overflow-hidden transition-all duration-150 hover:z-20 hover:shadow-lg hover:scale-[1.02]',
                          statusStyles[b.status] || 'bg-slate-600/30 border-slate-500/60 text-slate-300',
                          conflict && 'ring-2 ring-red-500/70 border-l-red-500',
                          hoveredBooking === b.id && 'z-20 shadow-xl scale-[1.02]'
                        )}
                        style={style}
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookingClick(b);
                        }}
                        onMouseEnter={() => setHoveredBooking(b.id)}
                        onMouseLeave={() => setHoveredBooking(null)}
                      >
                        <div className="flex items-center gap-1 text-xs font-medium truncate">
                          <User className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{memberName}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] opacity-80 mt-0.5">
                          <Clock className="w-2.5 h-2.5 flex-shrink-0" />
                          <span>
                            {b.startTime}-{b.endTime}
                          </span>
                        </div>

                        {hoveredBooking === b.id && (
                          <div className="absolute top-full left-0 mt-1 z-30 w-56 p-3 rounded-lg bg-slate-800 border border-slate-700 shadow-xl">
                            <div className="text-sm font-semibold text-slate-100 mb-1">{memberName}</div>
                            <div className="text-xs text-slate-400 space-y-0.5">
                              <div>日期：{b.date}</div>
                              <div>
                                时间：{b.startTime} - {b.endTime}
                              </div>
                              <div>状态：{b.status}</div>
                              {b.notes && <div>备注：{b.notes}</div>}
                              {conflict && <div className="text-red-400 font-medium">⚠ 时间冲突</div>}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
