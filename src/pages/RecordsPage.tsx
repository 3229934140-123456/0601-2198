import { useState, useMemo, useRef } from "react";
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
  Camera,
  X,
  ImageIcon,
  CheckCircle2,
  Circle,
  Dumbbell,
  Clock,
  User,
  CalendarDays,
  Upload,
  Gauge,
  NotebookPen,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RecordSetForm {
  id: string;
  exerciseName: string;
  setNumber: number;
  actualWeight: number;
  actualReps: number;
  rpe: number;
  completed: boolean;
}

interface RecordFormState {
  memberId: string;
  bookingId: string;
  date: string;
  duration: number;
  completionRate: number;
  overallRPE: number;
  summary: string;
  sets: RecordSetForm[];
}

const emptyForm: RecordFormState = {
  memberId: "",
  bookingId: "",
  date: new Date().toISOString().split("T")[0],
  duration: 60,
  completionRate: 100,
  overallRPE: 7,
  summary: "",
  sets: [],
};

export default function RecordsPage() {
  const {
    members,
    records,
    recordSets,
    bookings,
    photos,
    addRecord,
    updateRecord,
    deleteRecord,
    addRecordSet,
    updateRecordSet,
    deleteRecordSet,
    addPhoto,
    deletePhoto,
  } = useAppStore();

  const [searchMember, setSearchMember] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<RecordFormState>(emptyForm);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const memberMap = useMemo(() => {
    const map = new Map<string, typeof members[0]>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const filteredRecords = useMemo(() => {
    let result = [...records].sort((a, b) => b.date.localeCompare(a.date));
    if (searchMember.trim()) {
      const q = searchMember.trim().toLowerCase();
      result = result.filter((r) => {
        const m = memberMap.get(r.memberId);
        return m?.name.toLowerCase().includes(q) || m?.phone.includes(q);
      });
    }
    return result;
  }, [records, searchMember, memberMap]);

  const bookingOptions = useMemo(() => {
    if (!form.memberId) return [];
    return bookings
      .filter(
        (b) =>
          b.memberId === form.memberId &&
          (b.status === "待上课" || b.status === "进行中" || b.status === "已完成")
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [bookings, form.memberId]);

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
    setForm({ ...emptyForm });
    setDrawerOpen(true);
  };

  const openEdit = (recordId: string) => {
    const rec = records.find((r) => r.id === recordId);
    if (!rec) return;
    const sets = recordSets
      .filter((rs) => rs.recordId === recordId)
      .map((rs) => ({
        id: rs.id,
        exerciseName: rs.exerciseName,
        setNumber: rs.setNumber,
        actualWeight: rs.actualWeight,
        actualReps: rs.actualReps,
        rpe: rs.rpe,
        completed: rs.completed,
      }));
    setEditingId(recordId);
    setForm({
      memberId: rec.memberId,
      bookingId: rec.bookingId,
      date: rec.date,
      duration: rec.duration,
      completionRate: rec.completionRate,
      overallRPE: rec.overallRPE,
      summary: rec.summary,
      sets,
    });
    setDrawerOpen(true);
  };

  const handleSave = () => {
    if (!form.memberId) return;
    const now = new Date().toISOString();
    if (editingId) {
      updateRecord(editingId, {
        memberId: form.memberId,
        bookingId: form.bookingId,
        date: form.date,
        duration: form.duration,
        completionRate: form.completionRate,
        overallRPE: form.overallRPE,
        summary: form.summary,
      });
      const existing = recordSets.filter((rs) => rs.recordId === editingId);
      existing.forEach((e) => {
        const updated = form.sets.find((s) => s.id === e.id);
        if (updated) {
          updateRecordSet(e.id, {
            exerciseName: updated.exerciseName,
            setNumber: updated.setNumber,
            actualWeight: updated.actualWeight,
            actualReps: updated.actualReps,
            rpe: updated.rpe,
            completed: updated.completed,
          });
        } else {
          deleteRecordSet(e.id);
        }
      });
      form.sets.forEach((s) => {
        if (!existing.find((e) => e.id === s.id)) {
          addRecordSet({
            recordId: editingId,
            exerciseName: s.exerciseName,
            setNumber: s.setNumber,
            actualWeight: s.actualWeight,
            actualReps: s.actualReps,
            rpe: s.rpe,
            completed: s.completed,
          });
        }
      });
    } else {
      const newId = addRecord({
        memberId: form.memberId,
        bookingId: form.bookingId,
        date: form.date,
        duration: form.duration,
        completionRate: form.completionRate,
        overallRPE: form.overallRPE,
        summary: form.summary,
      });
      form.sets.forEach((s) => {
        addRecordSet({
          recordId: newId,
          exerciseName: s.exerciseName,
          setNumber: s.setNumber,
          actualWeight: s.actualWeight,
          actualReps: s.actualReps,
          rpe: s.rpe,
          completed: s.completed,
        });
      });
    }
    setDrawerOpen(false);
    setEditingId(null);
  };

  const addExercise = () => {
    setForm((prev) => {
      const exercises = [...new Set(prev.sets.map((s) => s.exerciseName))];
      const nextSetNum = prev.sets.length + 1;
      return {
        ...prev,
        sets: [
          ...prev.sets,
          {
            id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            exerciseName: exercises[exercises.length - 1] || "",
            setNumber: nextSetNum,
            actualWeight: 0,
            actualReps: 0,
            rpe: 7,
            completed: false,
          },
        ],
      };
    });
  };

  const addSetForExercise = (exerciseName: string) => {
    setForm((prev) => {
      const sameEx = prev.sets.filter((s) => s.exerciseName === exerciseName);
      const nextSetNum = sameEx.length + 1;
      return {
        ...prev,
        sets: [
          ...prev.sets,
          {
            id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            exerciseName,
            setNumber: nextSetNum,
            actualWeight: sameEx[sameEx.length - 1]?.actualWeight || 0,
            actualReps: sameEx[sameEx.length - 1]?.actualReps || 0,
            rpe: sameEx[sameEx.length - 1]?.rpe || 7,
            completed: false,
          },
        ],
      };
    });
  };

  const removeSet = (setId: string) => {
    setForm((prev) => {
      const target = prev.sets.find((s) => s.id === setId);
      if (!target) return prev;
      let newSets = prev.sets.filter((s) => s.id !== setId);
      newSets = newSets.map((s) => {
        if (s.exerciseName === target.exerciseName && s.setNumber > target.setNumber) {
          return { ...s, setNumber: s.setNumber - 1 };
        }
        return s;
      });
      return { ...prev, sets: newSets };
    });
  };

  const updateSet = (setId: string, patch: Partial<RecordSetForm>) => {
    setForm((prev) => ({
      ...prev,
      sets: prev.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
    }));
  };

  const handlePhotosUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editingId || !e.target.files) return;
    Array.from(e.target.files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        if (dataUrl) {
          addPhoto({
            recordId: editingId,
            dataUrl,
            caption: "",
          });
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const recordPhotos = (recordId: string) => photos.filter((p) => p.recordId === recordId);

  const exerciseNamesFromSets = (sets: RecordSetForm[]) =>
    [...new Set(sets.map((s) => s.exerciseName).filter(Boolean))];

  return (
    <div className="space-y-6 animate-fade-in-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">课后记录</h1>
          <p className="text-slate-400 text-sm mt-1">记录每节课程的训练内容和反馈</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              placeholder="搜索会员姓名/电话"
              value={searchMember}
              onChange={(e) => setSearchMember(e.target.value)}
              className="pl-9 w-full sm:w-64"
            />
          </div>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" />
            新建记录
          </Button>
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <NotebookPen className="w-12 h-12 text-slate-600 mb-3" />
            <p className="text-slate-400 mb-4">暂无训练记录</p>
            <Button onClick={openCreate} variant="secondary" size="sm">
              <Plus className="w-4 h-4" />
              添加第一条记录
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="relative">
          <div className="absolute left-6 top-2 bottom-2 w-px bg-gradient-to-b from-blue-500/50 via-slate-700 to-orange-500/50" />
          <div className="space-y-4">
            {filteredRecords.map((rec, idx) => {
              const member = memberMap.get(rec.memberId);
              const sets = recordSets.filter((rs) => rs.recordId === rec.id);
              const isExpanded = expandedIds.has(rec.id);
              const recPhotos = recordPhotos(rec.id);

              return (
                <div key={rec.id} className="relative pl-16">
                  <div
                    className={cn(
                      "absolute left-4 w-5 h-5 rounded-full border-2 z-10 transition-all",
                      rec.completionRate >= 90
                        ? "bg-emerald-500 border-emerald-400 shadow-lg shadow-emerald-500/50"
                        : rec.completionRate >= 70
                        ? "bg-amber-500 border-amber-400 shadow-lg shadow-amber-500/50"
                        : "bg-red-500 border-red-400 shadow-lg shadow-red-500/50"
                    )}
                    style={{ top: "28px" }}
                  />
                  <Card
                    className={cn(
                      "transition-all duration-300 hover:shadow-xl hover:border-slate-600/50",
                      isExpanded && "border-blue-500/30"
                    )}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {member?.name?.[0] || "?"}
                          </div>
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-white text-base">
                                {member?.name || "未知会员"}
                              </span>
                              <Badge
                                variant={
                                  rec.completionRate >= 90
                                    ? "success"
                                    : rec.completionRate >= 70
                                    ? "warning"
                                    : "danger"
                                }
                              >
                                完成 {rec.completionRate}%
                              </Badge>
                              <Badge variant="info">
                                <Gauge className="w-3 h-3 mr-1" />
                                RPE {rec.overallRPE}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                              <span className="flex items-center gap-1">
                                <CalendarDays className="w-3.5 h-3.5" />
                                {rec.date}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {rec.duration} 分钟
                              </span>
                              <span className="flex items-center gap-1">
                                <Dumbbell className="w-3.5 h-3.5" />
                                {sets.length} 组动作
                              </span>
                              {recPhotos.length > 0 && (
                                <span className="flex items-center gap-1">
                                  <ImageIcon className="w-3.5 h-3.5" />
                                  {recPhotos.length} 张照片
                                </span>
                              )}
                            </div>
                            {rec.summary && (
                              <p className="text-sm text-slate-300 line-clamp-1 max-w-xl">
                                {rec.summary}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(rec.id)}
                          >
                            <Edit className="w-4 h-4" />
                            编辑
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => {
                              setDeleteTargetId(rec.id);
                              setDeleteModalOpen(true);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleExpand(rec.id)}
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    {isExpanded && (
                      <CardContent className="space-y-5 animate-fade-in-slide-up">
                        {sets.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-3">
                              <Dumbbell className="w-4 h-4 text-blue-400" />
                              <h4 className="text-sm font-medium text-slate-200">训练明细</h4>
                            </div>
                            <div className="space-y-3">
                              {[...new Set(sets.map((s) => s.exerciseName))].map((exName) => {
                                const exSets = sets.filter((s) => s.exerciseName === exName);
                                return (
                                  <div
                                    key={exName}
                                    className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4"
                                  >
                                    <div className="font-medium text-slate-200 mb-3 flex items-center gap-2">
                                      {exName}
                                      <span className="text-xs text-slate-500">
                                        {exSets.length} 组
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-xs">
                                      <div className="text-slate-500 font-medium px-2">组别</div>
                                      <div className="text-slate-500 font-medium px-2">重量</div>
                                      <div className="text-slate-500 font-medium px-2">次数</div>
                                      <div className="text-slate-500 font-medium px-2">RPE</div>
                                      <div className="text-slate-500 font-medium px-2">状态</div>
                                      {exSets.map((s) => (
                                        <div
                                          key={s.id}
                                          className="contents"
                                        >
                                          <div className="px-2 py-1.5 text-slate-300 font-mono">
                                            #{s.setNumber}
                                          </div>
                                          <div className="px-2 py-1.5 text-slate-300 font-mono">
                                            {s.actualWeight}kg
                                          </div>
                                          <div className="px-2 py-1.5 text-slate-300 font-mono">
                                            {s.actualReps} 次
                                          </div>
                                          <div className="px-2 py-1.5 text-slate-300 font-mono">
                                            {s.rpe}
                                          </div>
                                          <div className="px-2 py-1.5">
                                            {s.completed ? (
                                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                            ) : (
                                              <Circle className="w-4 h-4 text-slate-500" />
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {recPhotos.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-3">
                              <Camera className="w-4 h-4 text-orange-400" />
                              <h4 className="text-sm font-medium text-slate-200">训练照片</h4>
                            </div>
                            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                              {recPhotos.map((p) => (
                                <div
                                  key={p.id}
                                  className="group relative aspect-square rounded-lg overflow-hidden cursor-pointer border border-slate-700 hover:border-blue-500/50 transition-all"
                                  onClick={() => setPhotoPreviewUrl(p.dataUrl)}
                                >
                                  <img
                                    src={p.dataUrl}
                                    alt={p.caption || "训练照"}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                  {p.caption && (
                                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-xs text-white">
                                      {p.caption}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {rec.summary && (
                          <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4">
                            <div className="text-xs text-slate-500 mb-1">教练备注</div>
                            <p className="text-sm text-slate-300 whitespace-pre-wrap">
                              {rec.summary}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    )}
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingId ? "编辑课后记录" : "新建课后记录"}
        side="right"
        className="max-w-xl"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>会员 *</Label>
              <Select
                value={form.memberId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, memberId: e.target.value, bookingId: "" }))
                }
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
            <div>
              <Label>关联预约</Label>
              <Select
                value={form.bookingId}
                onChange={(e) => {
                  const b = bookings.find((bk) => bk.id === e.target.value);
                  setForm((p) => ({
                    ...p,
                    bookingId: e.target.value,
                    date: b?.date || p.date,
                  }));
                }}
                className="mt-1.5"
                disabled={!form.memberId}
              >
                <option value="">无</option>
                {bookingOptions.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.date} {b.startTime}-{b.endTime} ({b.status})
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>训练日期</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>时长 (分钟)</Label>
              <Input
                type="number"
                min={0}
                value={form.duration}
                onChange={(e) =>
                  setForm((p) => ({ ...p, duration: Number(e.target.value) || 0 }))
                }
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label>完成度</Label>
                <span className="text-sm font-mono text-blue-400">{form.completionRate}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={form.completionRate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, completionRate: Number(e.target.value) }))
                }
                className="w-full accent-blue-500"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label>整体 RPE</Label>
                <span className="text-sm font-mono text-orange-400">{form.overallRPE}</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={form.overallRPE}
                onChange={(e) =>
                  setForm((p) => ({ ...p, overallRPE: Number(e.target.value) }))
                }
                className="w-full accent-orange-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-blue-400" />
                <Label className="m-0">训练动作明细</Label>
              </div>
              <Button variant="secondary" size="sm" onClick={addExercise}>
                <Plus className="w-4 h-4" />
                添加动作
              </Button>
            </div>

            {form.sets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center">
                <Dumbbell className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-500">暂无动作，点击上方按钮添加</p>
              </div>
            ) : (
              <div className="space-y-4">
                {exerciseNamesFromSets(form.sets).map((exName) => {
                  const exSets = form.sets.filter((s) => s.exerciseName === exName);
                  return (
                    <div
                      key={exName}
                      className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4"
                    >
                      <div className="flex items-center justify-between mb-3 gap-2">
                        <Input
                          value={exName}
                          onChange={(e) => {
                            const newName = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              sets: prev.sets.map((s) =>
                                s.exerciseName === exName ? { ...s, exerciseName: newName } : s
                              ),
                            }));
                          }}
                          className="flex-1"
                          placeholder="动作名称"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => addSetForExercise(exName)}
                          className="flex-shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                          加组
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {exSets.map((s) => (
                          <div
                            key={s.id}
                            className="grid grid-cols-12 gap-2 items-center text-xs"
                          >
                            <div className="col-span-2 text-slate-400">#{s.setNumber}</div>
                            <div className="col-span-3">
                              <Input
                                type="number"
                                min={0}
                                step={0.5}
                                value={s.actualWeight}
                                onChange={(e) =>
                                  updateSet(s.id, {
                                    actualWeight: Number(e.target.value) || 0,
                                  })
                                }
                                placeholder="kg"
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="col-span-2">
                              <Input
                                type="number"
                                min={0}
                                value={s.actualReps}
                                onChange={(e) =>
                                  updateSet(s.id, {
                                    actualReps: Number(e.target.value) || 0,
                                  })
                                }
                                placeholder="次"
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="col-span-3 flex items-center gap-1.5">
                              <input
                                type="range"
                                min={1}
                                max={10}
                                value={s.rpe}
                                onChange={(e) =>
                                  updateSet(s.id, { rpe: Number(e.target.value) })
                                }
                                className="flex-1 accent-orange-500 h-1"
                              />
                              <span className="text-xs font-mono text-orange-400 w-6 text-center">
                                {s.rpe}
                              </span>
                            </div>
                            <div className="col-span-2 flex items-center justify-end gap-1">
                              <button
                                onClick={() =>
                                  updateSet(s.id, { completed: !s.completed })
                                }
                                className="p-1 rounded hover:bg-slate-700/50 transition-colors"
                                title={s.completed ? "已完成" : "未完成"}
                              >
                                {s.completed ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-500" />
                                )}
                              </button>
                              <button
                                onClick={() => removeSet(s.id)}
                                className="p-1 rounded hover:bg-red-500/20 transition-colors"
                              >
                                <Trash2 className="w-4 h-4 text-red-400" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {editingId && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-orange-400" />
                  <Label className="m-0">训练照片</Label>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4" />
                  上传
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotosUpload}
                  className="hidden"
                />
              </div>
              {(() => {
                const phs = recordPhotos(editingId);
                if (phs.length === 0) {
                  return (
                    <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center">
                      <ImageIcon className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                      <p className="text-sm text-slate-500">点击上传按钮添加动作照片</p>
                    </div>
                  );
                }
                return (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {phs.map((p) => (
                      <div
                        key={p.id}
                        className="group relative aspect-square rounded-lg overflow-hidden border border-slate-700"
                      >
                        <img
                          src={p.dataUrl}
                          alt=""
                          className="w-full h-full object-cover"
                          onClick={() => setPhotoPreviewUrl(p.dataUrl)}
                        />
                        <button
                          onClick={() => deletePhoto(p.id)}
                          className="absolute top-1 right-1 p-1 rounded bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          <div>
            <Label>训练总结 / 备注</Label>
            <Textarea
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="记录会员今日训练状态、突破点、需要注意的问题..."
              className="mt-1.5 min-h-[100px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-800/50">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={!form.memberId}>
              {editingId ? "保存修改" : "创建记录"}
            </Button>
          </div>
        </div>
      </Drawer>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="确认删除"
        description="删除后将无法恢复，相关的动作组数和照片数据也将一并删除"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
              取消
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteTargetId) deleteRecord(deleteTargetId);
                setDeleteModalOpen(false);
                setDeleteTargetId(null);
              }}
            >
              确认删除
            </Button>
          </>
        }
      />

      <Modal
        open={!!photoPreviewUrl}
        onClose={() => setPhotoPreviewUrl(null)}
        className="!max-w-3xl"
      >
        {photoPreviewUrl && (
          <img src={photoPreviewUrl} alt="预览" className="w-full h-auto rounded-lg" />
        )}
      </Modal>
    </div>
  );
}
