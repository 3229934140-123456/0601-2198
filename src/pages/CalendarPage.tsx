import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CalendarDays, List, Plus, CheckCircle2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Drawer } from '@/components/ui/Drawer';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/date';
import MonthView from '@/components/calendar/MonthView';
import WeekView from '@/components/calendar/WeekView';
import BookingModal from '@/components/calendar/BookingModal';
import ConflictAlert from '@/components/calendar/ConflictAlert';
import LeavePicker from '@/components/calendar/LeavePicker';
import { BookingCard, MemberInfoCard } from '@/components/calendar/BookingCard';
import type { Booking } from '@/types';

export default function CalendarPage() {
  const navigate = useNavigate();
  const bookings = useAppStore((s) => s.bookings);
  const calendarView = useAppStore((s) => s.calendarView);
  const setCalendarView = useAppStore((s) => s.setCalendarView);
  const setCurrentDate = useAppStore((s) => s.setCurrentDate);
  const checkConflicts = useAppStore((s) => s.checkConflicts);
  const cancelBooking = useAppStore((s) => s.cancelBooking);
  const deleteBooking = useAppStore((s) => s.deleteBooking);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [defaultDate, setDefaultDate] = useState('');
  const [defaultTime, setDefaultTime] = useState('');
  const [sideDrawerOpen, setSideDrawerOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date(), 'YYYY-MM-DD'));
  const [dayListOpen, setDayListOpen] = useState(false);
  const [leavePickerOpen, setLeavePickerOpen] = useState(false);
  const [leaveBooking, setLeaveBooking] = useState<Booking | null>(null);
  const [activeMenuBooking, setActiveMenuBooking] = useState<string | null>(null);

  const today = formatDate(new Date(), 'YYYY-MM-DD');

  const todayBookings = useMemo(() => bookings
    .filter((b) => b.date === today && b.status !== '已取消' && b.status !== 'cancelled')
    .sort((a, b) => a.startTime.localeCompare(b.startTime)), [bookings, today]);

  const selectedDateBookings = useMemo(() => bookings
    .filter((b) => b.date === selectedDate && b.status !== '已取消' && b.status !== 'cancelled')
    .sort((a, b) => a.startTime.localeCompare(b.startTime)), [bookings, selectedDate]);

  const globalConflicts = useMemo(() => {
    const result: Booking[] = [];
    const seen = new Set<string>();
    for (const b of bookings) {
      if (['已取消', 'cancelled', '请假', 'leave'].includes(b.status)) continue;
      const conflicts = checkConflicts(b.date, b.startTime, b.endTime, b.id);
      if (conflicts.length > 0) {
        if (!seen.has(b.id)) { result.push(b); seen.add(b.id); }
        for (const c of conflicts) if (!seen.has(c.id)) { result.push(c); seen.add(c.id); }
      }
    }
    return result;
  }, [bookings, checkConflicts]);

  const handleDateClick = (date: string) => { setSelectedDate(date); setDayListOpen(true); };
  const handleSlotClick = (date: string, time: string) => { setEditingBooking(null); setDefaultDate(date); setDefaultTime(time); setModalOpen(true); };
  const handleBookingClick = (booking: Booking) => { setEditingBooking(booking); setModalOpen(true); };
  const handleNewBooking = () => { setEditingBooking(null); setDefaultDate(today); setDefaultTime('09:00'); setModalOpen(true); };
  const handleEdit = (b: Booking) => { setEditingBooking(b); setModalOpen(true); setActiveMenuBooking(null); };
  const handleCancel = (id: string) => { cancelBooking(id); setActiveMenuBooking(null); };
  const handleDelete = (id: string) => { deleteBooking(id); setActiveMenuBooking(null); };
  const handleMarkLeave = (b: Booking) => { setLeaveBooking(b); setLeavePickerOpen(true); setActiveMenuBooking(null); };
  const handleGoToday = () => { setCurrentDate(today); setSelectedDate(today); };
  void navigate;

  const cardProps = (b: Booking) => ({
    booking: b, activeMenu: activeMenuBooking, onMenuToggle: setActiveMenuBooking,
    onEdit: handleEdit, onCancel: handleCancel, onDelete: handleDelete, onMarkLeave: handleMarkLeave,
  });

  const EmptyState = ({ icon: Icon, text, showBtn }: { icon: any; text: string; showBtn?: boolean }) => (
    <div className="text-center py-12">
      <div className="w-16 h-16 mx-auto rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-slate-500" />
      </div>
      <div className="text-slate-400 text-sm">{text}</div>
      {showBtn && <Button variant="primary" size="sm" className="mt-4" onClick={handleNewBooking}><Plus className="w-4 h-4" /> 新建预约</Button>}
    </div>
  );

  const OverviewCard = () => (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" />今日概览</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 rounded-lg bg-slate-800/50"><div className="text-2xl font-bold text-slate-100">{todayBookings.length}</div><div className="text-xs text-slate-400 mt-0.5">总数</div></div>
          <div className="text-center p-3 rounded-lg bg-slate-800/50"><div className="text-2xl font-bold text-emerald-400">{todayBookings.filter((b) => ['已完成', 'completed'].includes(b.status)).length}</div><div className="text-xs text-slate-400 mt-0.5">已完成</div></div>
          <div className="text-center p-3 rounded-lg bg-slate-800/50"><div className="text-2xl font-bold text-yellow-400">{todayBookings.filter((b) => ['请假', 'leave'].includes(b.status)).length}</div><div className="text-xs text-slate-400 mt-0.5">请假</div></div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-5 min-h-screen" onClick={() => setActiveMenuBooking(null)}>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5"><Calendar className="w-7 h-7 text-blue-400" />预约日历</h1>
          <p className="text-slate-400 text-sm mt-1">查看和管理课程预约安排</p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={handleGoToday}>今天</Button>
          <div className="flex rounded-lg border border-slate-700/50 overflow-hidden">
            <button className={cn('px-3.5 h-9 text-sm font-medium flex items-center gap-1.5 transition', calendarView === 'month' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800/50 text-slate-400 hover:text-slate-200')} onClick={() => setCalendarView('month')}><CalendarDays className="w-4 h-4" />月</button>
            <button className={cn('px-3.5 h-9 text-sm font-medium flex items-center gap-1.5 transition', calendarView === 'week' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800/50 text-slate-400 hover:text-slate-200')} onClick={() => setCalendarView('week')}><List className="w-4 h-4" />周</button>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setSideDrawerOpen(true)} className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" />今日 ({todayBookings.length})</Button>
        </div>
      </div>

      {globalConflicts.length > 0 && <div onClick={(e) => e.stopPropagation()}><ConflictAlert conflicts={globalConflicts} /></div>}

      <div onClick={(e) => e.stopPropagation()}>
        {calendarView === 'month' ? <MonthView onDateClick={handleDateClick} /> : <WeekView onSlotClick={handleSlotClick} onBookingClick={handleBookingClick} />}
      </div>

      <button className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-orange-500 text-white shadow-xl shadow-blue-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition z-40" onClick={(e) => { e.stopPropagation(); handleNewBooking(); }}>
        <Plus className="w-7 h-7" />
      </button>

      <Drawer open={sideDrawerOpen} onClose={() => setSideDrawerOpen(false)} side="right" title={`今日预约 · ${formatDate(new Date(), 'MM月DD日')}`}>
        <div className="space-y-5" onClick={(e) => e.stopPropagation()}>
          <OverviewCard />
          {todayBookings.length > 0 ? (
            <div className="space-y-3">{todayBookings.map((b) => (
              <div key={b.id}>
                <BookingCard {...cardProps(b)} />
                <MemberInfoCard memberId={b.memberId} />
              </div>
            ))}</div>
          ) : <EmptyState icon={CalendarDays} text="今日暂无预约" showBtn />}
        </div>
      </Drawer>

      <Drawer open={dayListOpen} onClose={() => setDayListOpen(false)} side="right" title={`${selectedDate} 的预约`}>
        <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
          <Button variant="primary" className="w-full" onClick={() => handleSlotClick(selectedDate, '09:00')}><Plus className="w-4 h-4" /> 快捷新建预约</Button>
          {selectedDateBookings.length > 0 ? (
            <div className="space-y-3">{selectedDateBookings.map((b) => <BookingCard key={b.id} {...cardProps(b)} />)}</div>
          ) : <EmptyState icon={X} text="当天暂无预约" />}
        </div>
      </Drawer>

      <Drawer open={leavePickerOpen} onClose={() => { setLeavePickerOpen(false); setLeaveBooking(null); }} side="right" title="请假处理">
        <div onClick={(e) => e.stopPropagation()}>
          {leaveBooking && <LeavePicker booking={leaveBooking} onClose={() => { setLeavePickerOpen(false); setLeaveBooking(null); }} onComplete={() => {}} />}
        </div>
      </Drawer>

      <BookingModal open={modalOpen} onClose={() => setModalOpen(false)} booking={editingBooking} defaultDate={defaultDate} defaultTime={defaultTime} />
    </div>
  );
}
