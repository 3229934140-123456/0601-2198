import { useState, useEffect, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input, Label, Textarea, Select } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/utils/date';
import ConflictAlert from './ConflictAlert';
import type { Booking } from '@/types';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  booking?: Booking | null;
  defaultDate?: string;
  defaultTime?: string;
}

export default function BookingModal({ open, onClose, booking, defaultDate, defaultTime }: BookingModalProps) {
  const members = useAppStore((s) => s.members);
  const addBooking = useAppStore((s) => s.addBooking);
  const updateBooking = useAppStore((s) => s.updateBooking);
  const checkConflicts = useAppStore((s) => s.checkConflicts);
  const markLeave = useAppStore((s) => s.markLeave);

  const [memberId, setMemberId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [isLeave, setIsLeave] = useState(false);
  const [makeupDate, setMakeupDate] = useState('');
  const [makeupTime, setMakeupTime] = useState('09:00');

  const conflicts = useMemo(() => {
    if (!date || !startTime || !endTime) return [];
    return checkConflicts(date, startTime, endTime, booking?.id);
  }, [date, startTime, endTime, booking?.id, checkConflicts]);

  useEffect(() => {
    if (open) {
      if (booking) {
        setMemberId(booking.memberId);
        setDate(booking.date);
        setStartTime(booking.startTime);
        setEndTime(booking.endTime);
        setNotes(booking.notes || '');
        setIsLeave(booking.status === '请假' || booking.status === 'leave');
        setMakeupDate('');
        setMakeupTime('09:00');
      } else {
        setMemberId(members[0]?.id || '');
        setDate(defaultDate || formatDate(new Date(), 'YYYY-MM-DD'));
        const [h, m] = (defaultTime || '09:00').split(':').map(Number);
        setStartTime(defaultTime || '09:00');
        setEndTime(`${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
        setNotes('');
        setIsLeave(false);
        setMakeupDate('');
        setMakeupTime('09:00');
      }
    }
  }, [open, booking, defaultDate, defaultTime, members]);

  const handleSubmit = () => {
    if (!memberId || !date || !startTime || !endTime) return;

    if (isLeave && booking) {
      const mkTime = makeupDate && makeupTime ? `${makeupTime}-${makeupEndTime()}` : undefined;
      markLeave(booking.id, makeupDate || undefined, mkTime);
    } else if (booking) {
      updateBooking(booking.id, {
        memberId,
        date,
        startTime,
        endTime,
        notes,
        status: isLeave ? '请假' : booking.status,
      });
    } else {
      addBooking({
        memberId,
        date,
        startTime,
        endTime,
        status: isLeave ? '请假' : '待上课',
        notes,
        isMakeup: false,
        makeupFor: '',
      });
      if (isLeave && makeupDate && makeupTime) {
        setTimeout(() => {
          addBooking({
            memberId,
            date: makeupDate,
            startTime: makeupTime,
            endTime: makeupEndTime(),
            status: '待上课',
            notes: '补课',
            isMakeup: true,
            makeupFor: '',
          });
        }, 50);
      }
    }
    onClose();
  };

  const makeupEndTime = () => {
    const [h, m] = makeupTime.split(':').map(Number);
    return `${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={booking ? '编辑预约' : '新建预约'}
      description={booking ? '修改课程预约信息' : '创建新的课程预约'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            取消
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {booking ? '保存' : '创建'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {conflicts.length > 0 && <ConflictAlert conflicts={conflicts} />}

        <div className="space-y-2">
          <Label>会员</Label>
          <Select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
          <Label>日期</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>开始时间</Label>
            <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>结束时间</Label>
            <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>
        </div>

        <div className="space-y-2">
          <Label>备注</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="添加备注信息..."
            rows={3}
          />
        </div>

        <div className="flex items-center gap-2 py-2">
          <input
            type="checkbox"
            id="isLeave"
            checked={isLeave}
            onChange={(e) => setIsLeave(e.target.checked)}
            className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-yellow-500 focus:ring-yellow-500"
          />
          <Label htmlFor="isLeave" className="cursor-pointer m-0">
            标记为请假
          </Label>
        </div>

        {isLeave && (
          <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4 space-y-4">
            <div className="text-sm font-medium text-yellow-400">补课安排（可选）</div>
            <div className="space-y-2">
              <Label>补课日期</Label>
              <Input type="date" value={makeupDate} onChange={(e) => setMakeupDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>补课时间</Label>
              <Input type="time" value={makeupTime} onChange={(e) => setMakeupTime(e.target.value)} />
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
