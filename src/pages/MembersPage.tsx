import { useState, useMemo } from 'react';
import { UserPlus, Users, UserCheck, Calendar, AlertCircle } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import MemberCard from '@/components/members/MemberCard';
import MemberSearch from '@/components/members/MemberSearch';
import MemberForm from '@/components/members/MemberForm';

export default function MembersPage() {
  const members = useAppStore((s) => s.members);
  const bookings = useAppStore((s) => s.bookings);
  const assessments = useAppStore((s) => s.assessments);
  const deleteMember = useAppStore((s) => s.deleteMember);
  const setCurrentMemberId = useAppStore((s) => s.setCurrentMemberId);

  const [formOpen, setFormOpen] = useState(false);
  const [editMember, setEditMember] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [goalFilter, setGoalFilter] = useState('all');
  const [activityFilter, setActivityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('joinDate');

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .split('T')[0];
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  const weekStartStr = weekStart.toISOString().split('T')[0];

  const stats = useMemo(() => {
    const newThisMonth = members.filter((m: any) => m.joinDate >= thisMonthStart).length;
    const trainingToday = bookings.filter(
      (b: any) => b.date === todayStr && ['已完成', '进行中', '待上课'].includes(b.status)
    ).length;
    const needAssessment = members.filter((m: any) => {
      const memberAssess = assessments
        .filter((a: any) => a.memberId === m.id)
        .sort((a: any, b: any) => b.date.localeCompare(a.date));
      if (memberAssess.length === 0) return true;
      const nextDate = memberAssess[0].nextReminder;
      return nextDate && nextDate <= todayStr;
    }).length;
    return {
      total: members.length,
      newThisMonth,
      trainingToday,
      needAssessment
    };
  }, [members, bookings, assessments, todayStr, thisMonthStart]);

  const filteredMembers = useMemo(() => {
    let list = [...members];
    if (searchQuery) {
      list = list.filter((m: any) =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (goalFilter !== 'all') {
      list = list.filter((m: any) => m.goal === goalFilter);
    }
    if (activityFilter !== 'all') {
      const activeMemberIds = bookings
        .filter((b: any) => {
          if (activityFilter === 'week') return b.date >= weekStartStr;
          if (activityFilter === 'month') return b.date >= thisMonthStart;
          return false;
        })
        .map((b: any) => b.memberId);
      list = list.filter((m: any) => activeMemberIds.includes(m.id));
    }
    list.sort((a: any, b: any) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'zh-CN');
      if (sortBy === 'joinDate') return b.joinDate.localeCompare(a.joinDate);
      if (sortBy === 'lastTraining') {
        return (b.lastTrainingDate || '').localeCompare(a.lastTrainingDate || '');
      }
      return 0;
    });
    return list;
  }, [members, searchQuery, goalFilter, activityFilter, sortBy, bookings, weekStartStr, thisMonthStart]);

  const handleEdit = (member: any) => {
    setEditMember(member);
    setFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('确定删除该会员吗？相关数据将一并删除。')) {
      deleteMember(id);
    }
  };

  const handleNew = () => {
    setEditMember(null);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">会员管理</h1>
          <p className="text-slate-400 text-sm mt-1">管理所有会员信息和训练状态</p>
        </div>
        <Button onClick={handleNew}>
          <UserPlus className="w-4 h-4" />
          新建会员
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">总会员数</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-orange-500/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">本月新增</p>
              <p className="text-3xl font-bold text-emerald-400 mt-1">+{stats.newThisMonth}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">今日训练</p>
              <p className="text-3xl font-bold text-cyan-400 mt-1">{stats.trainingToday}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">待体测预警</p>
              <p className="text-3xl font-bold text-amber-400 mt-1">{stats.needAssessment}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-amber-400" />
            </div>
          </div>
        </Card>
      </div>

      <MemberSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        goalFilter={goalFilter}
        onGoalFilterChange={setGoalFilter}
        activityFilter={activityFilter}
        onActivityFilterChange={setActivityFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {filteredMembers.length === 0 ? (
        <Card className="p-16">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-orange-500/20 flex items-center justify-center mb-4">
              <Users className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">
              {searchQuery || goalFilter !== 'all' || activityFilter !== 'all'
                ? '未找到匹配的会员'
                : '暂无会员'}
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              {searchQuery || goalFilter !== 'all' || activityFilter !== 'all'
                ? '试试调整筛选条件'
                : '点击下方按钮创建第一个会员档案'}
            </p>
            <Button onClick={handleNew}>
              <UserPlus className="w-4 h-4" />
              创建会员档案
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMembers.map((member: any) => (
            <MemberCard
              key={member.id}
              member={member}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <MemberForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditMember(null);
        }}
        editMember={editMember}
      />
    </div>
  );
}
