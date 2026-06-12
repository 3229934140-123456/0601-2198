import { useState, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { Input, Label, Textarea, Select } from "@/components/ui/Input";
import { useAppStore } from "@/store/useAppStore";
import {
  Plus,
  Search,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit,
  X,
  User,
  CalendarDays,
  Download,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  AlertCircle,
  TrendingUp,
  Ruler,
  Scale,
  Heart,
  Gauge,
  Flame,
  Dumbbell,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
  ComposedChart,
  Bar,
} from "recharts";
import { cn } from "@/lib/utils";
import type { Assessment } from '@/types';

interface AssessmentFormState {
  memberId: string;
  date: string;
  height: number;
  weight: number;
  bmi: number;
  bodyFat: number;
  muscleMass: number;
  waist: number;
  chest: number;
  hips: number;
  nextReminder: string;
}

const emptyForm: AssessmentFormState = {
  memberId: "",
  date: new Date().toISOString().split("T")[0],
  height: 0,
  weight: 0,
  bmi: 0,
  bodyFat: 0,
  muscleMass: 0,
  waist: 0,
  chest: 0,
  hips: 0,
  nextReminder: "",
};

const calcBMI = (h: number, w: number) => {
  if (!h || !w) return 0;
  const hm = h / 100;
  return Math.round((w / (hm * hm)) * 10) / 10;
};

const getBMICategory = (bmi: number) => {
  if (bmi < 18.5) return { label: "偏瘦", color: "text-blue-400", bg: "bg-blue-500/20" };
  if (bmi < 24) return { label: "正常", color: "text-emerald-400", bg: "bg-emerald-500/20" };
  if (bmi < 28) return { label: "超重", color: "text-amber-400", bg: "bg-amber-500/20" };
  return { label: "肥胖", color: "text-red-400", bg: "bg-red-500/20" };
};

const getBodyFatCategory = (bf: number, gender: string) => {
  const isFemale = gender === "女" || gender === "female";
  if (isFemale) {
    if (bf < 14) return "偏低";
    if (bf < 25) return "理想";
    if (bf < 32) return "偏高";
    return "过高";
  }
  if (bf < 6) return "偏低";
  if (bf < 17) return "理想";
  if (bf < 25) return "偏高";
  return "过高";
};

const formatDiff = (cur: number, prev: number | undefined, unit = "") => {
  if (prev === undefined || cur === prev) {
    return { icon: Minus, text: "-", color: "text-slate-500" };
  }
  const diff = Math.round((cur - prev) * 10) / 10;
  if (diff > 0) {
    return { icon: ArrowUpRight, text: `+${diff}${unit}`, color: "text-emerald-400" };
  }
  return { icon: ArrowDownRight, text: `${diff}${unit}`, color: "text-red-400" };
};

export default function AssessmentsPage() {
  const { members, assessments, addAssessment, deleteAssessment, exportMemberSummary } =
    useAppStore();

  const [selectedMemberId, setSelectedMemberId] = useState<string>("");
  const [searchMember, setSearchMember] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AssessmentFormState>(emptyForm);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [chartMetric, setChartMetric] = useState<"combo" | "weight" | "bmi" | "bodyFat" | "muscle" | "circumference">("combo");

  const filteredMembers = useMemo(() => {
    const q = searchMember.trim().toLowerCase();
    return members.filter((m) => {
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.phone.includes(q);
    });
  }, [members, searchMember]);

  const currentMember = useMemo(
    () => members.find((m) => m.id === selectedMemberId),
    [members, selectedMemberId]
  );

  const memberAssessments = useMemo(() => {
    if (!selectedMemberId) return [];
    return assessments
      .filter((a) => a.memberId === selectedMemberId)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [assessments, selectedMemberId]);

  const latestAssessment = memberAssessments[memberAssessments.length - 1];
  const prevAssessment = memberAssessments[memberAssessments.length - 2];

  const chartData = useMemo(() => {
    return memberAssessments.map((a) => ({
      date: a.date.slice(5),
      weight: a.weight,
      bmi: a.bmi,
      bodyFat: a.bodyFat,
      muscleMass: a.muscleMass,
      waist: a.waist,
      chest: a.chest,
      hips: a.hips,
      fatFree: Math.round((a.weight - (a.weight * a.bodyFat) / 100) * 10) / 10,
      fatMass: Math.round(((a.weight * a.bodyFat) / 100) * 10) / 10,
    }));
  }, [memberAssessments]);

  const upcomingReminders = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    return assessments
      .filter((a) => a.nextReminder && a.nextReminder >= today)
      .sort((a, b) => a.nextReminder.localeCompare(b.nextReminder))
      .slice(0, 5)
      .map((a) => ({
        ...a,
        member: members.find((m) => m.id === a.memberId),
        daysLeft: Math.ceil(
          (new Date(a.nextReminder).getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24)
        ),
      }));
  }, [assessments, members]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openCreate = () => {
    setEditingId(null);
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 30);
    setForm({
      ...emptyForm,
      memberId: selectedMemberId,
      height: currentMember?.height ? Number(currentMember.height) : latestAssessment?.height || 0,
      nextReminder: nextDate.toISOString().split("T")[0],
    });
    setDrawerOpen(true);
  };

  const openEdit = (a: Assessment) => {
    setEditingId(a.id);
    setForm({
      memberId: a.memberId,
      date: a.date,
      height: a.height,
      weight: a.weight,
      bmi: a.bmi,
      bodyFat: a.bodyFat,
      muscleMass: a.muscleMass,
      waist: a.waist,
      chest: a.chest,
      hips: a.hips,
      nextReminder: a.nextReminder,
    });
    setDrawerOpen(true);
  };

  const handleSave = () => {
    if (!form.memberId) return;
    const bmi = form.bmi || calcBMI(form.height, form.weight);
    if (editingId) {
      // 暂无更新方法，删除后重建
      deleteAssessment(editingId);
    }
    addAssessment({
      memberId: form.memberId,
      date: form.date,
      height: form.height,
      weight: form.weight,
      bmi,
      bodyFat: form.bodyFat,
      muscleMass: form.muscleMass,
      waist: form.waist,
      chest: form.chest,
      hips: form.hips,
      nextReminder: form.nextReminder,
    });
    setDrawerOpen(false);
    setEditingId(null);
  };

  const handleExport = () => {
    if (!selectedMemberId) return;
    const summary = exportMemberSummary(selectedMemberId);
    if (!summary.member) return;

    const lines: string[] = [];
    lines.push(`=== ${summary.member.name} 体测数据报告 ===`);
    lines.push(`生成时间: ${new Date().toLocaleString()}`);
    lines.push(``);
    lines.push(`--- 基本信息 ---`);
    lines.push(`姓名: ${summary.member.name}`);
    lines.push(`目标: ${summary.member.goal}`);
    lines.push(`入会日期: ${summary.member.joinDate}`);
    lines.push(``);

    if (summary.assessments.length > 0) {
      lines.push(`--- 体测记录 (${summary.assessments.length}次) ---`);
      lines.push(
        `日期\t身高(cm)\t体重(kg)\tBMI\t体脂率(%)\t肌肉量(kg)\t腰围(cm)\t胸围(cm)\t臀围(cm)`
      );
      summary.assessments.forEach((a) => {
        lines.push(
          `${a.date}\t${a.height}\t${a.weight}\t${a.bmi}\t${a.bodyFat}\t${a.muscleMass}\t${a.waist}\t${a.chest}\t${a.hips}`
        );
      });
      lines.push(` `);

      if (summary.firstAssessment && summary.latestAssessment) {
        const f = summary.firstAssessment;
        const l = summary.latestAssessment;
        lines.push(`--- 首末对比 ---`);
        lines.push(`首次: ${f.date}  →  最新: ${l.date}`);
        lines.push(`体重变化: ${(f.weight - l.weight).toFixed(1)} kg`);
        lines.push(`BMI变化: ${(f.bmi - l.bmi).toFixed(1)}`);
        lines.push(`体脂变化: ${(f.bodyFat - l.bodyFat).toFixed(1)} %`);
        lines.push(`肌肉变化: ${(l.muscleMass - f.muscleMass).toFixed(1)} kg`);
        lines.push(`腰围变化: ${(f.waist - l.waist).toFixed(1)} cm`);
      }
    }

    lines.push(` `);
    lines.push(`--- 训练统计 ---`);
    lines.push(`训练计划: ${summary.stats.totalPlans} 个`);
    lines.push(`课后记录: ${summary.stats.totalRecords} 次`);
    lines.push(`预约课程: ${summary.stats.totalBookings} 节`);
    lines.push(`完成课程: ${summary.stats.completedBookings} 节`);
    lines.push(`平均完成度: ${summary.stats.avgCompletionRate}%`);
    lines.push(`平均RPE: ${summary.stats.avgOverallRPE}`);

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${summary.member.name}_体测报告_${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const StatCard = ({
    icon: Icon,
    label,
    value,
    unit,
    diff,
    colorClass,
  }: {
    icon: any;
    label: string;
    value: number | string;
    unit?: string;
    diff?: ReturnType<typeof formatDiff>;
    colorClass?: string;
  }) => {
    const DiffIcon = diff?.icon;
    return (
      <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4 hover:border-slate-600 transition-colors">
        <div className="flex items-start justify-between mb-2">
          <div
            className={cn(
              "w-9 h-9 rounded-lg flex items-center justify-center",
              colorClass || "bg-blue-500/20 text-blue-400"
            )}
          >
            <Icon className="w-4.5 h-4.5" />
          </div>
          {diff && DiffIcon && (
            <div className={cn("flex items-center gap-0.5 text-xs font-medium", diff.color)}>
              <DiffIcon className="w-3.5 h-3.5" />
              <span>{diff.text}</span>
            </div>
          )}
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white font-mono tracking-tight">{value}</span>
          {unit && <span className="text-xs text-slate-500">{unit}</span>}
        </div>
        <div className="text-xs text-slate-400 mt-1">{label}</div>
      </div>
    );
  };

  const MetricBadge = ({
    active,
    label,
    onClick,
  }: {
    active: boolean;
    label: string;
    onClick: () => void;
  }) => (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
        active
          ? "bg-gradient-to-r from-blue-500 to-orange-500 text-white shadow-lg shadow-blue-500/25"
          : "bg-slate-800/50 text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
      )}
    >
      {label}
    </button>
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-slate-700 bg-slate-900/95 backdrop-blur px-3 py-2 shadow-xl">
          <p className="text-xs font-medium text-slate-300 mb-1.5">{label}</p>
          {payload.map((entry: any, i: number) => (
            <div key={i} className="flex items-center gap-2 text-xs py-0.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: entry.color }}
              />
              <span className="text-slate-400 w-16">{entry.name}</span>
              <span className="text-white font-mono">{entry.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    if (chartData.length === 0) return null;
    switch (chartMetric) {
      case "weight":
        return (
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="gWeight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
            <YAxis stroke="#64748B" fontSize={11} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="weight"
              name="体重(kg)"
              stroke="#3B82F6"
              strokeWidth={2.5}
              fill="url(#gWeight)"
              dot={{ r: 4, fill: "#3B82F6", stroke: "#1E293B", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        );
      case "bmi":
        return (
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="gBMI" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
            <YAxis stroke="#64748B" fontSize={11} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="bmi"
              name="BMI"
              stroke="#8B5CF6"
              strokeWidth={2.5}
              fill="url(#gBMI)"
              dot={{ r: 4, fill: "#8B5CF6", stroke: "#1E293B", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        );
      case "bodyFat":
        return (
          <ComposedChart data={chartData}>
            <defs>
              <linearGradient id="gFM" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F97316" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gFFM" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
            <YAxis yAxisId="left" stroke="#64748B" fontSize={11} />
            <YAxis yAxisId="right" orientation="right" stroke="#64748B" fontSize={11} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="fatMass"
              name="脂肪(kg)"
              stroke="#F97316"
              strokeWidth={2}
              fill="url(#gFM)"
            />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="fatFree"
              name="去脂体重(kg)"
              stroke="#22C55E"
              strokeWidth={2}
              fill="url(#gFFM)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="bodyFat"
              name="体脂率(%)"
              stroke="#F43F5E"
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
          </ComposedChart>
        );
      case "muscle":
        return (
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="gMuscle" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
            <YAxis stroke="#64748B" fontSize={11} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="muscleMass"
              name="肌肉量(kg)"
              stroke="#22C55E"
              strokeWidth={2.5}
              fill="url(#gMuscle)"
              dot={{ r: 4, fill: "#22C55E", stroke: "#1E293B", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        );
      case "circumference":
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
            <YAxis stroke="#64748B" fontSize={11} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line
              type="monotone"
              dataKey="waist"
              name="腰围(cm)"
              stroke="#F43F5E"
              strokeWidth={2.5}
              dot={{ r: 3.5 }}
            />
            <Line
              type="monotone"
              dataKey="chest"
              name="胸围(cm)"
              stroke="#06B6D4"
              strokeWidth={2.5}
              dot={{ r: 3.5 }}
            />
            <Line
              type="monotone"
              dataKey="hips"
              name="臀围(cm)"
              stroke="#A855F7"
              strokeWidth={2.5}
              dot={{ r: 3.5 }}
            />
          </LineChart>
        );
      case "combo":
      default:
        return (
          <ComposedChart data={chartData}>
            <defs>
              <linearGradient id="gW" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
            <YAxis yAxisId="left" stroke="#64748B" fontSize={11} />
            <YAxis yAxisId="right" orientation="right" stroke="#64748B" fontSize={11} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar
              yAxisId="left"
              dataKey="muscleMass"
              name="肌肉(kg)"
              fill="#22C55E"
              opacity={0.7}
              radius={[4, 4, 0, 0]}
            />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="weight"
              name="体重(kg)"
              stroke="#3B82F6"
              strokeWidth={2.5}
              fill="url(#gW)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="bodyFat"
              name="体脂率(%)"
              stroke="#F97316"
              strokeWidth={2.5}
              dot={{ r: 3.5 }}
            />
          </ComposedChart>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">体测对比</h1>
          <p className="text-slate-400 text-sm mt-1">追踪会员身体数据变化和训练效果</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">会员列表</CardTitle>
                <CardDescription>选择查看体测数据</CardDescription>
              </div>
            </div>
            <div className="relative mt-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="搜索会员"
                value={searchMember}
                onChange={(e) => setSearchMember(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {filteredMembers.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-sm">
                  暂无会员数据
                </div>
              ) : (
                filteredMembers.map((m) => {
                  const aCount = assessments.filter((a) => a.memberId === m.id).length;
                  const latest = [...assessments]
                    .filter((a) => a.memberId === m.id)
                    .sort((a, b) => b.date.localeCompare(a.date))[0];
                  const isActive = selectedMemberId === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMemberId(m.id)}
                      className={cn(
                        "w-full text-left rounded-xl p-3 transition-all border",
                        isActive
                          ? "bg-gradient-to-r from-blue-500/20 to-orange-500/10 border-blue-500/50 shadow-lg shadow-blue-500/10"
                          : "bg-slate-800/30 border-slate-700/50 hover:bg-slate-800/60 hover:border-slate-600"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {m.name?.[0] || "?"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={cn(
                                "font-medium text-sm truncate",
                                isActive ? "text-white" : "text-slate-200"
                              )}
                            >
                              {m.name}
                            </span>
                            <Badge variant="info" className="flex-shrink-0">
                              {aCount}次
                            </Badge>
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                            <span>{m.goal}</span>
                            <span className="w-1 h-1 rounded-full bg-slate-600" />
                            <span>{m.phone?.slice(-4)}</span>
                          </div>
                          {latest && (
                            <div className="text-[11px] text-slate-500 mt-1">
                              最新体测：{latest.date} · {latest.weight}kg
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-6">
          {!selectedMemberId ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-20">
                <Activity className="w-14 h-14 text-slate-600 mb-4" />
                <p className="text-slate-400 mb-2 text-base">请在左侧选择会员</p>
                <p className="text-slate-500 text-sm">查看体测数据、趋势图表与对比报告</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {currentMember?.name?.[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-semibold text-white">
                            {currentMember?.name}
                          </span>
                          <Badge variant="default">{currentMember?.goal}</Badge>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="w-3 h-3" />
                            共 {memberAssessments.length} 次体测
                          </span>
                          {latestAssessment && (
                            <span className="flex items-center gap-1">
                              <TrendingUp className="w-3 h-3" />
                              最新：{latestAssessment.date}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" size="sm" onClick={handleExport}>
                        <Download className="w-4 h-4" />
                        导出报告
                      </Button>
                      <Button size="sm" onClick={openCreate}>
                        <Plus className="w-4 h-4" />
                        新增体测
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {latestAssessment ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      <StatCard
                        icon={Scale}
                        label="体重"
                        value={latestAssessment.weight}
                        unit="kg"
                        diff={formatDiff(
                          latestAssessment.weight,
                          prevAssessment?.weight,
                          "kg"
                        )}
                        colorClass="bg-blue-500/20 text-blue-400"
                      />
                      <StatCard
                        icon={Ruler}
                        label="身高"
                        value={latestAssessment.height}
                        unit="cm"
                        colorClass="bg-cyan-500/20 text-cyan-400"
                      />
                      <StatCard
                        icon={Gauge}
                        label="BMI"
                        value={latestAssessment.bmi}
                        diff={formatDiff(
                          latestAssessment.bmi,
                          prevAssessment?.bmi
                        )}
                        colorClass={cn(
                          "text-white",
                          getBMICategory(latestAssessment.bmi).bg,
                          "text",
                          getBMICategory(latestAssessment.bmi).color.replace("text-", "")
                        )}
                      />
                      <StatCard
                        icon={Flame}
                        label="体脂率"
                        value={latestAssessment.bodyFat}
                        unit="%"
                        diff={formatDiff(
                          latestAssessment.bodyFat,
                          prevAssessment?.bodyFat,
                          "%"
                        )}
                        colorClass="bg-orange-500/20 text-orange-400"
                      />
                      <StatCard
                        icon={Dumbbell}
                        label="肌肉量"
                        value={latestAssessment.muscleMass}
                        unit="kg"
                        diff={
                          (() => {
                            const d = formatDiff(
                              latestAssessment.muscleMass,
                              prevAssessment?.muscleMass,
                              "kg"
                            );
                            return {
                              ...d,
                              color:
                                d.color === "text-emerald-400"
                                  ? "text-emerald-400"
                                  : d.color === "text-red-400"
                                  ? "text-red-400"
                                  : d.color,
                            };
                          })()
                        }
                        colorClass="bg-emerald-500/20 text-emerald-400"
                      />
                      <StatCard
                        icon={Heart}
                        label="腰围"
                        value={latestAssessment.waist}
                        unit="cm"
                        diff={formatDiff(
                          latestAssessment.waist,
                          prevAssessment?.waist,
                          "cm"
                        )}
                        colorClass="bg-pink-500/20 text-pink-400"
                      />
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <p className="text-slate-400 mb-3">该会员暂无体测记录</p>
                      <Button variant="secondary" size="sm" onClick={openCreate}>
                        <Plus className="w-4 h-4" />
                        添加首次体测
                      </Button>
                    </div>
                  )}

                  {latestAssessment && (
                    <div className="mt-5 pt-5 border-t border-slate-700/50 grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4">
                        <div className="text-xs text-slate-500 mb-1">BMI 分类</div>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "text-base font-semibold",
                              getBMICategory(latestAssessment.bmi).color
                            )}
                          >
                            {getBMICategory(latestAssessment.bmi).label}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          正常范围 18.5 - 24
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4">
                        <div className="text-xs text-slate-500 mb-1">体脂水平</div>
                        <div className="text-base font-semibold text-orange-400">
                          {getBodyFatCategory(
                            latestAssessment.bodyFat,
                            currentMember?.gender || "male"
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {currentMember?.gender === "女" || currentMember?.gender === "female"
                            ? "理想范围 14-25%"
                            : "理想范围 6-17%"}
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4">
                        <div className="text-xs text-slate-500 mb-1">内脏脂肪参考</div>
                        <div className="text-base font-semibold text-slate-200">
                          {latestAssessment.waist < 85 ? "良好" : latestAssessment.waist < 95 ? "偏高" : "超标"}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          腰围 {latestAssessment.waist} cm
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4">
                        <div className="text-xs text-slate-500 mb-1">下次复测</div>
                        {latestAssessment.nextReminder ? (
                          <>
                            <div className="text-base font-semibold text-emerald-400">
                              {latestAssessment.nextReminder}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-1">
                              还剩{" "}
                              {Math.ceil(
                                (new Date(latestAssessment.nextReminder).getTime() -
                                  Date.now()) /
                                  (1000 * 60 * 60 * 24)
                              )}{" "}
                              天
                            </div>
                          </>
                        ) : (
                          <div className="text-sm text-slate-500">未设置</div>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <CardTitle className="text-base">趋势图表</CardTitle>
                      <CardDescription>
                        {chartData.length} 条记录 · 可视化追踪变化
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <MetricBadge
                        active={chartMetric === "combo"}
                        label="综合视图"
                        onClick={() => setChartMetric("combo")}
                      />
                      <MetricBadge
                        active={chartMetric === "weight"}
                        label="体重"
                        onClick={() => setChartMetric("weight")}
                      />
                      <MetricBadge
                        active={chartMetric === "bmi"}
                        label="BMI"
                        onClick={() => setChartMetric("bmi")}
                      />
                      <MetricBadge
                        active={chartMetric === "bodyFat"}
                        label="体脂成分"
                        onClick={() => setChartMetric("bodyFat")}
                      />
                      <MetricBadge
                        active={chartMetric === "muscle"}
                        label="肌肉量"
                        onClick={() => setChartMetric("muscle")}
                      />
                      <MetricBadge
                        active={chartMetric === "circumference"}
                        label="围度对比"
                        onClick={() => setChartMetric("circumference")}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {chartData.length < 2 ? (
                    <div className="py-16 text-center">
                      <TrendingUp className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                      <p className="text-slate-400 text-sm">
                        需要至少 2 条体测记录才能生成趋势图
                      </p>
                    </div>
                  ) : (
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        {renderChart()}
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">体测历史记录</CardTitle>
                      <CardDescription>
                        按时间倒序展示所有记录，可展开查看详情
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {memberAssessments.length === 0 ? (
                    <div className="py-8 text-center text-slate-500 text-sm">
                      暂无历史记录
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-blue-500/40 via-slate-700 to-orange-500/40" />
                      <div className="space-y-3">
                        {[...memberAssessments].reverse().map((a, idx) => {
                          const prev = [...memberAssessments].reverse()[idx + 1];
                          const isExpanded = expandedIds.has(a.id);
                          return (
                            <div key={a.id} className="relative pl-12">
                              <div
                                className="absolute left-2 w-5 h-5 rounded-full bg-slate-900 border-2 z-10 flex items-center justify-center"
                                style={{
                                  top: "14px",
                                  borderColor:
                                    idx === 0 ? "#22C55E" : "#3B82F6",
                                }}
                              >
                                <div
                                  className={cn(
                                    "w-2 h-2 rounded-full",
                                    idx === 0 ? "bg-emerald-400" : "bg-blue-400"
                                  )}
                                />
                              </div>
                              <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 overflow-hidden hover:border-slate-600 transition-colors">
                                <div className="p-4">
                                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                      <div>
                                        <div className="text-sm font-semibold text-white">
                                          {a.date}
                                        </div>
                                        {idx === 0 && (
                                          <Badge variant="success" className="mt-1">
                                            最新
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                                      <span>
                                        体脂{" "}
                                        <span className="text-orange-400 font-mono ml-1">
                                          {a.bodyFat}%
                                        </span>
                                      </span>
                                      <span>
                                        体重{" "}
                                        <span className="text-blue-400 font-mono ml-1">
                                          {a.weight}kg
                                        </span>
                                      </span>
                                      <span>
                                        肌肉{" "}
                                        <span className="text-emerald-400 font-mono ml-1">
                                          {a.muscleMass}kg
                                        </span>
                                      </span>
                                      <div className="flex items-center gap-1">
                                        <button
                                          onClick={() => openEdit(a)}
                                          className="p-1.5 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-blue-400 transition-colors"
                                        >
                                          <Edit className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          onClick={() => {
                                            setDeleteTargetId(a.id);
                                            setDeleteModalOpen(true);
                                          }}
                                          className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          onClick={() => toggleExpand(a.id)}
                                          className="p-1.5 rounded-lg hover:bg-slate-700/50 text-slate-400 transition-colors"
                                        >
                                          {isExpanded ? (
                                            <ChevronUp className="w-3.5 h-3.5" />
                                          ) : (
                                            <ChevronDown className="w-3.5 h-3.5" />
                                          )}
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                {isExpanded && (
                                  <div className="px-4 pb-4 pt-0 border-t border-slate-700/50 animate-fade-in-slide-up">
                                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-4 mt-4">
                                      {[
                                        { label: "身高", v: a.height, u: "cm", c: "text-cyan-400" },
                                        { label: "体重", v: a.weight, u: "kg", c: "text-blue-400" },
                                        { label: "BMI", v: a.bmi, u: "", c: "text-purple-400" },
                                        { label: "体脂率", v: a.bodyFat, u: "%", c: "text-orange-400" },
                                        { label: "肌肉量", v: a.muscleMass, u: "kg", c: "text-emerald-400" },
                                        { label: "腰围", v: a.waist, u: "cm", c: "text-pink-400" },
                                        { label: "胸围", v: a.chest, u: "cm", c: "text-rose-400" },
                                      ].map((m, i) => (
                                        <div key={i}>
                                          <div className="text-[11px] text-slate-500">{m.label}</div>
                                          <div className={cn("text-sm font-mono font-medium mt-0.5", m.c)}>
                                            {m.v}
                                            {m.u && (
                                              <span className="text-xs text-slate-500 ml-0.5">
                                                {m.u}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-700/50">
                                      <div>
                                        <div className="text-[11px] text-slate-500 mb-1">
                                          臀围
                                        </div>
                                        <div className="text-sm font-mono text-violet-400">
                                          {a.hips} cm
                                        </div>
                                      </div>
                                      <div>
                                        <div className="text-[11px] text-slate-500 mb-1">
                                          下次复测
                                        </div>
                                        <div className="text-sm font-mono text-amber-400">
                                          {a.nextReminder || "未设置"}
                                        </div>
                                      </div>
                                    </div>
                                    {prev && (
                                      <div className="mt-4 pt-4 border-t border-slate-700/50">
                                        <div className="text-[11px] text-slate-500 mb-2">
                                          相比上一次 ({prev.date})
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                          {[
                                            {
                                              l: "体重",
                                              d: a.weight - prev.weight,
                                              u: "kg",
                                            },
                                            {
                                              l: "BMI",
                                              d: Math.round((a.bmi - prev.bmi) * 10) / 10,
                                              u: "",
                                            },
                                            {
                                              l: "体脂",
                                              d: a.bodyFat - prev.bodyFat,
                                              u: "%",
                                            },
                                            {
                                              l: "肌肉",
                                              d: a.muscleMass - prev.muscleMass,
                                              u: "kg",
                                            },
                                            {
                                              l: "腰围",
                                              d: a.waist - prev.waist,
                                              u: "cm",
                                            },
                                          ].map((item, i) => {
                                            const isGood =
                                              (item.l === "体重" ||
                                                item.l === "BMI" ||
                                                item.l === "体脂" ||
                                                item.l === "腰围")
                                                ? item.d < 0
                                                : item.d > 0;
                                            const isZero = item.d === 0;
                                            return (
                                              <div
                                                key={i}
                                                className={cn(
                                                  "px-2.5 py-1 rounded-lg text-xs flex items-center gap-1",
                                                  isZero
                                                    ? "bg-slate-700/50 text-slate-400"
                                                    : isGood
                                                    ? "bg-emerald-500/15 text-emerald-400"
                                                    : "bg-amber-500/15 text-amber-400"
                                                )}
                                              >
                                                <span>{item.l}</span>
                                                {isZero ? (
                                                  <Minus className="w-3 h-3" />
                                                ) : item.d > 0 ? (
                                                  <ArrowUpRight className="w-3 h-3" />
                                                ) : (
                                                  <ArrowDownRight className="w-3 h-3" />
                                                )}
                                                <span>
                                                  {item.d > 0 ? "+" : ""}
                                                  {item.d}
                                                  {item.u}
                                                </span>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {!selectedMemberId && upcomingReminders.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  <CardTitle className="text-base">即将到期的复测提醒</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {upcomingReminders.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-lg bg-slate-800/40 border border-slate-700/50 p-3 hover:bg-slate-800/60 transition-colors cursor-pointer"
                      onClick={() => setSelectedMemberId(r.memberId)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                          {r.member?.name?.[0] || "?"}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-slate-200">
                            {r.member?.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            复测：{r.nextReminder}
                          </div>
                        </div>
                      </div>
                      <Badge
                        variant={
                          r.daysLeft <= 3
                            ? "danger"
                            : r.daysLeft <= 7
                            ? "warning"
                            : "info"
                        }
                      >
                        {r.daysLeft === 0 ? "今天" : `${r.daysLeft} 天后`}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingId ? "编辑体测数据" : "新增体测数据"}
        side="right"
        className="max-w-xl"
      >
        <div className="space-y-5">
          <div>
            <Label>会员 *</Label>
            <Select
              value={form.memberId}
              onChange={(e) => setForm((p) => ({ ...p, memberId: e.target.value }))}
              className="mt-1.5"
            >
              <option value="">请选择会员</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} - {m.phone}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>体测日期 *</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>下次复测提醒</Label>
              <Input
                type="date"
                value={form.nextReminder}
                onChange={(e) =>
                  setForm((p) => ({ ...p, nextReminder: e.target.value }))
                }
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>身高 (cm) *</Label>
              <Input
                type="number"
                step="0.1"
                value={form.height || ""}
                onChange={(e) => {
                  const h = Number(e.target.value) || 0;
                  setForm((p) => ({
                    ...p,
                    height: h,
                    bmi: p.weight ? calcBMI(h, p.weight) : p.bmi,
                  }));
                }}
                className="mt-1.5"
                placeholder="175"
              />
            </div>
            <div>
              <Label>体重 (kg) *</Label>
              <Input
                type="number"
                step="0.1"
                value={form.weight || ""}
                onChange={(e) => {
                  const w = Number(e.target.value) || 0;
                  setForm((p) => ({
                    ...p,
                    weight: w,
                    bmi: p.height ? calcBMI(p.height, w) : p.bmi,
                  }));
                }}
                className="mt-1.5"
                placeholder="70"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label>BMI</Label>
                <span className="text-xs text-slate-500">
                  {form.bmi ? getBMICategory(form.bmi).label : "自动计算"}
                </span>
              </div>
              <Input
                type="number"
                step="0.1"
                value={form.bmi || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bmi: Number(e.target.value) || 0 }))
                }
                placeholder="根据身高体重计算"
                className={cn(
                  form.bmi &&
                    getBMICategory(form.bmi).color === "text-emerald-400"
                    ? "!border-emerald-500/50"
                    : ""
                )}
              />
            </div>
            <div>
              <Label>体脂率 (%) *</Label>
              <Input
                type="number"
                step="0.1"
                value={form.bodyFat || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bodyFat: Number(e.target.value) || 0 }))
                }
                className="mt-1.5"
                placeholder="20"
              />
            </div>
          </div>

          <div>
            <Label>肌肉量 (kg)</Label>
            <Input
              type="number"
              step="0.1"
              value={form.muscleMass || ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, muscleMass: Number(e.target.value) || 0 }))
              }
              className="mt-1.5"
              placeholder="30"
            />
          </div>

          <div>
            <div className="text-xs font-medium text-slate-300 mb-2">围度数据 (cm)</div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>腰围</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={form.waist || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, waist: Number(e.target.value) || 0 }))
                  }
                  className="mt-1.5"
                  placeholder="80"
                />
              </div>
              <div>
                <Label>胸围</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={form.chest || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, chest: Number(e.target.value) || 0 }))
                  }
                  className="mt-1.5"
                  placeholder="95"
                />
              </div>
              <div>
                <Label>臀围</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={form.hips || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, hips: Number(e.target.value) || 0 }))
                  }
                  className="mt-1.5"
                  placeholder="95"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4">
            <div className="text-xs font-medium text-slate-300 mb-2">数据预览</div>
            {form.height && form.weight ? (
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>身高 × 体重</span>
                  <span className="text-slate-200 font-mono">
                    {form.height} cm × {form.weight} kg
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>BMI</span>
                  <span
                    className={cn(
                      "font-mono font-medium",
                      getBMICategory(form.bmi || 0).color
                    )}
                  >
                    {form.bmi || calcBMI(form.height, form.weight)}
                    <span className="text-slate-500 text-xs ml-1 font-normal">
                      ({getBMICategory(form.bmi || calcBMI(form.height, form.weight)).label})
                    </span>
                  </span>
                </div>
                {form.bodyFat > 0 && (
                  <div className="flex justify-between text-slate-400">
                    <span>脂肪重量</span>
                    <span className="text-orange-400 font-mono">
                      {Math.round((form.weight * form.bodyFat) / 10)} kg
                    </span>
                  </div>
                )}
                {form.muscleMass > 0 && (
                  <div className="flex justify-between text-slate-400">
                    <span>肌肉占比</span>
                    <span className="text-emerald-400 font-mono">
                      {form.weight
                        ? Math.round((form.muscleMass / form.weight) * 1000) / 10
                        : "-"}
                      %
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">请先填写身高和体重</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-800/50">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={!form.memberId || !form.date}>
              {editingId ? "保存修改" : "保存体测"}
            </Button>
          </div>
        </div>
      </Drawer>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="确认删除体测记录"
        description="删除后将无法恢复，会员的体测趋势数据将更新"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
              取消
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteTargetId) deleteAssessment(deleteTargetId);
                setDeleteModalOpen(false);
                setDeleteTargetId(null);
              }}
            >
              确认删除
            </Button>
          </>
        }
      />
    </div>
  );
}
