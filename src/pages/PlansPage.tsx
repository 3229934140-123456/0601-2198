import { useState, useEffect, useMemo } from 'react';
import {
  UserPlus,
  Plus,
  ClipboardCopy,
  Save,
  LayoutTemplate,
  Dumbbell,
  ChevronDown,
  Edit2,
  X,
  Check,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select, Textarea } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { useAppStore } from '@/store/useAppStore';
import WeekTimeline from '@/components/plans/WeekTimeline';
import ExerciseLibrary from '@/components/plans/ExerciseLibrary';
import TemplatePicker from '@/components/plans/TemplatePicker';
import { generateId } from '@/data/seedData';

export default function PlansPage() {
  const members = useAppStore((s) => s.members);
  const plans = useAppStore((s) => s.plans);
  const planExercises = useAppStore((s) => s.planExercises);
  const currentMemberId = useAppStore((s) => s.currentMemberId);
  const setCurrentMemberId = useAppStore((s) => s.setCurrentMemberId);
  const addPlan = useAppStore((s) => s.addPlan);
  const updatePlan = useAppStore((s) => s.updatePlan);
  const deletePlan = useAppStore((s) => s.deletePlan);
  const duplicatePlan = useAppStore((s) => s.duplicatePlan);
  const addPlanExercise = useAppStore((s) => s.addPlanExercise);
  const updatePlanExercise = useAppStore((s) => s.updatePlanExercise);
  const deletePlanExercise = useAppStore((s) => s.deletePlanExercise);
  const applyTemplate = useAppStore((s) => s.applyTemplate);
  const saveTemplate = useAppStore((s) => s.saveTemplate);

  const [selectedMemberId, setSelectedMemberId] = useState<string>(currentMemberId || '');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryDayOfWeek, setLibraryDayOfWeek] = useState(1);
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [exerciseEditOpen, setExerciseEditOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<any>(null);
  const [planFormOpen, setPlanFormOpen] = useState(false);
  const [newPlanData, setNewPlanData] = useState({ name: '', startDate: '', endDate: '' });
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
  const [templateForm, setTemplateForm] = useState({ name: '', category: '减脂', description: '' });

  useEffect(() => {
    if (!selectedMemberId && members.length > 0) {
      setSelectedMemberId(members[0].id);
    }
  }, [members]);

  useEffect(() => {
    if (currentMemberId && currentMemberId !== selectedMemberId) {
      setSelectedMemberId(currentMemberId);
    }
  }, [currentMemberId]);

  useEffect(() => {
    setCurrentMemberId(selectedMemberId || null);
  }, [selectedMemberId, setCurrentMemberId]);

  const memberPlans = useMemo(() => {
    return plans.filter((p: any) => p.memberId === selectedMemberId);
  }, [plans, selectedMemberId]);

  useEffect(() => {
    if (memberPlans.length > 0 && !memberPlans.find((p: any) => p.id === selectedPlanId)) {
      setSelectedPlanId(memberPlans[0].id);
    }
    if (memberPlans.length === 0) {
      setSelectedPlanId('');
    }
  }, [memberPlans, selectedPlanId]);

  const currentPlan = memberPlans.find((p: any) => p.id === selectedPlanId);
  const currentPlanExercises = useMemo(
    () => planExercises.filter((pe: any) => pe.planId === selectedPlanId),
    [planExercises, selectedPlanId]
  );
  const selectedMember = members.find((m: any) => m.id === selectedMemberId);

  const handleAddExercise = (dayOfWeek: number) => {
    setLibraryDayOfWeek(dayOfWeek);
    setLibraryOpen(true);
  };

  const handleSelectFromLibrary = (exData: any) => {
    const dayExercises = currentPlanExercises.filter(
      (pe: any) => pe.dayOfWeek === libraryDayOfWeek
    );
    const maxOrder = dayExercises.reduce(
      (max: number, pe: any) => Math.max(max, pe.orderIndex || 0),
      0
    );
    addPlanExercise({
      planId: selectedPlanId,
      name: exData.name,
      muscleGroup: exData.muscleGroup,
      sets: exData.sets,
      reps: exData.reps,
      weight: exData.weight,
      rpe: exData.rpe,
      dayOfWeek: libraryDayOfWeek,
      orderIndex: maxOrder + 1,
      notes: ''
    });
    setLibraryOpen(false);
  };

  const handleEditExercise = (exercise: any) => {
    setEditingExercise({ ...exercise });
    setExerciseEditOpen(true);
  };

  const handleSaveExercise = () => {
    if (!editingExercise) return;
    updatePlanExercise(editingExercise.id, {
      name: editingExercise.name,
      muscleGroup: editingExercise.muscleGroup,
      sets: Number(editingExercise.sets),
      reps: Number(editingExercise.reps),
      weight: editingExercise.weight,
      rpe: Number(editingExercise.rpe),
      dayOfWeek: Number(editingExercise.dayOfWeek),
      notes: editingExercise.notes
    });
    setExerciseEditOpen(false);
    setEditingExercise(null);
  };

  const handleDeleteExercise = (id: string) => {
    if (confirm('确定删除该动作吗？')) {
      deletePlanExercise(id);
    }
  };

  const handleCreatePlan = () => {
    if (!selectedMemberId || !newPlanData.name) return;
    const now = new Date();
    const start = newPlanData.startDate || now.toISOString().split('T')[0];
    const endDate = newPlanData.endDate;
    let end = endDate;
    if (!end) {
      const d = new Date(start);
      d.setDate(d.getDate() + 6);
      end = d.toISOString().split('T')[0];
    }
    const existingWeeks = plans.filter((p: any) => p.memberId === selectedMemberId).length;
    const planId = addPlan({
      memberId: selectedMemberId,
      name: newPlanData.name,
      weekNumber: existingWeeks + 1,
      startDate: start,
      endDate: end,
      status: '未开始',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    });
    if (planId) setSelectedPlanId(planId);
    setPlanFormOpen(false);
    setNewPlanData({ name: '', startDate: '', endDate: '' });
  };

  const handleDuplicatePlan = () => {
    if (!selectedPlanId) return;
    const src = plans.find((p: any) => p.id === selectedPlanId);
    if (!src) return;
    const start = new Date(src.endDate);
    start.setDate(start.getDate() + 1);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const newId = duplicatePlan(
      selectedPlanId,
      start.toISOString().split('T')[0],
      end.toISOString().split('T')[0],
      (src.weekNumber || 0) + 1
    );
    if (newId) setSelectedPlanId(newId);
  };

  const handleDeletePlan = () => {
    if (!selectedPlanId) return;
    if (!confirm('确定删除当前训练计划吗？')) return;
    deletePlan(selectedPlanId);
  };

  const handleApplyTemplate = (templateId: string) => {
    if (!selectedPlanId) return;
    applyTemplate(templateId, selectedPlanId);
  };

  const handleSaveTemplate = () => {
    if (!selectedPlanId || !templateForm.name.trim()) return;
    saveTemplate(
      templateForm.name.trim(),
      templateForm.category,
      templateForm.description,
      selectedPlanId
    );
    setSaveTemplateOpen(false);
    setTemplateForm({ name: '', category: '减脂', description: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">训练计划</h1>
          <p className="text-slate-400 text-sm mt-1">制定和管理会员个性化训练方案</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="w-48 pr-8"
            >
              <option value="">请选择会员</option>
              {members.map((m: any) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          <Button variant="secondary" onClick={() => setPlanFormOpen(true)}>
            <Plus className="w-4 h-4" />
            新增计划
          </Button>
        </div>
      </div>

      {selectedMemberId && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/50 pb-2">
          {memberPlans.length === 0 && (
            <Badge variant="warning" className="text-xs">该会员暂无训练计划，请点击"新增计划"创建</Badge>
          )}
          {memberPlans.map((plan: any, idx: number) => (
            <button
              key={plan.id}
              onClick={() => setSelectedPlanId(plan.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedPlanId === plan.id
                  ? 'bg-gradient-to-r from-blue-500 to-orange-500 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              {plan.name}
              <span className="ml-2 text-xs opacity-75">
                {plan.startDate?.slice(5)} ~ {plan.endDate?.slice(5)}
              </span>
            </button>
          ))}
        </div>
      )}

      {currentPlan && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex-1 min-w-[200px] flex items-center gap-3">
            <Badge variant="info" className="text-xs">
              {currentPlan.status || '进行中'}
            </Badge>
            <span className="text-sm text-slate-400">
              第 {currentPlan.weekNumber} 周 · {currentPlan.startDate} ~ {currentPlan.endDate}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setTemplatePickerOpen(true)}>
              <LayoutTemplate className="w-4 h-4" />
              选择模板
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setSaveTemplateOpen(true)}>
              <Save className="w-4 h-4" />
              保存为模板
            </Button>
            <Button variant="secondary" size="sm" onClick={handleDuplicatePlan}>
              <ClipboardCopy className="w-4 h-4" />
              复制计划
            </Button>
            <Button variant="danger" size="sm" onClick={handleDeletePlan}>
              <Trash2 className="w-4 h-4" />
              删除计划
            </Button>
          </div>
        </div>
      )}

      {selectedMemberId ? (
        selectedPlanId ? (
          <WeekTimeline
            planId={selectedPlanId}
            exercises={currentPlanExercises}
            startDate={currentPlan?.startDate}
            onAddExercise={handleAddExercise}
            onEditExercise={handleEditExercise}
            onDeleteExercise={handleDeleteExercise}
          />
        ) : (
          <Card className="p-16">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-orange-500/20 flex items-center justify-center mb-4">
                <Dumbbell className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-200 mb-2">暂无训练计划</h3>
              <p className="text-sm text-slate-500 mb-6">
                为「{selectedMember?.name || '该会员'}」创建第一个训练计划
              </p>
              <Button onClick={() => setPlanFormOpen(true)}>
                <Plus className="w-4 h-4" />
                创建训练计划
              </Button>
            </div>
          </Card>
        )
      ) : (
        <Card className="p-16">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-4">
              <UserPlus className="w-10 h-10 text-slate-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">请先选择会员</h3>
            <p className="text-sm text-slate-500">在顶部下拉框选择要管理训练计划的会员</p>
          </div>
        </Card>
      )}

      <ExerciseLibrary
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        dayOfWeek={libraryDayOfWeek}
        onSelect={handleSelectFromLibrary}
      />

      <TemplatePicker
        open={templatePickerOpen}
        onClose={() => setTemplatePickerOpen(false)}
        onApply={handleApplyTemplate}
        selectedMemberName={selectedMember?.name}
      />

      <Modal
        open={exerciseEditOpen}
        onClose={() => {
          setExerciseEditOpen(false);
          setEditingExercise(null);
        }}
        title="编辑动作"
        footer={
          <div className="flex items-center gap-3 w-full">
            <Button
              variant="secondary"
              onClick={() => {
                setExerciseEditOpen(false);
                setEditingExercise(null);
              }}
              className="flex-1"
            >
              <X className="w-4 h-4" />
              取消
            </Button>
            <Button onClick={handleSaveExercise} className="flex-1">
              <Check className="w-4 h-4" />
              保存
            </Button>
          </div>
        }
      >
        {editingExercise && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>动作名称</Label>
              <Input
                value={editingExercise.name}
                onChange={(e) =>
                  setEditingExercise({ ...editingExercise, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>肌肉群</Label>
              <Select
                value={editingExercise.muscleGroup}
                onChange={(e) =>
                  setEditingExercise({ ...editingExercise, muscleGroup: e.target.value })
                }
              >
                <option value="胸部">胸部</option>
                <option value="背部">背部</option>
                <option value="腿部">腿部</option>
                <option value="肩部">肩部</option>
                <option value="核心">核心</option>
                <option value="有氧">有氧</option>
                <option value="手臂">手臂</option>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>组数</Label>
                <Input
                  type="number"
                  value={editingExercise.sets}
                  onChange={(e) =>
                    setEditingExercise({ ...editingExercise, sets: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>次数</Label>
                <Input
                  type="number"
                  value={editingExercise.reps}
                  onChange={(e) =>
                    setEditingExercise({ ...editingExercise, reps: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>RPE</Label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={editingExercise.rpe}
                  onChange={(e) =>
                    setEditingExercise({ ...editingExercise, rpe: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>重量</Label>
                <Input
                  value={editingExercise.weight}
                  onChange={(e) =>
                    setEditingExercise({ ...editingExercise, weight: e.target.value })
                  }
                  placeholder="如：40kg 或 自重"
                />
              </div>
              <div className="space-y-1.5">
                <Label>安排日</Label>
                <Select
                  value={editingExercise.dayOfWeek}
                  onChange={(e) =>
                    setEditingExercise({ ...editingExercise, dayOfWeek: e.target.value })
                  }
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>
                      周{['一', '二', '三', '四', '五', '六', '日'][d - 1]}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>备注</Label>
              <Textarea
                value={editingExercise.notes || ''}
                onChange={(e) =>
                  setEditingExercise({ ...editingExercise, notes: e.target.value })
                }
                rows={3}
                placeholder="动作注意事项..."
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={planFormOpen}
        onClose={() => setPlanFormOpen(false)}
        title="新建训练计划"
        footer={
          <div className="flex items-center gap-3 w-full">
            <Button variant="secondary" onClick={() => setPlanFormOpen(false)} className="flex-1">
              <X className="w-4 h-4" />
              取消
            </Button>
            <Button onClick={handleCreatePlan} className="flex-1">
              <Check className="w-4 h-4" />
              创建
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>计划名称 *</Label>
            <Input
              value={newPlanData.name}
              onChange={(e) => setNewPlanData({ ...newPlanData, name: e.target.value })}
              placeholder="如：减脂循环训练 · 第3周"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>开始日期</Label>
              <Input
                type="date"
                value={newPlanData.startDate}
                onChange={(e) => setNewPlanData({ ...newPlanData, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>结束日期</Label>
              <Input
                type="date"
                value={newPlanData.endDate}
                onChange={(e) => setNewPlanData({ ...newPlanData, endDate: e.target.value })}
              />
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={saveTemplateOpen}
        onClose={() => setSaveTemplateOpen(false)}
        title="保存为模板"
        footer={
          <div className="flex items-center gap-3 w-full">
            <Button variant="secondary" onClick={() => setSaveTemplateOpen(false)} className="flex-1">
              <X className="w-4 h-4" />
              取消
            </Button>
            <Button onClick={handleSaveTemplate} className="flex-1">
              <Save className="w-4 h-4" />
              保存
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>模板名称 *</Label>
            <Input
              value={templateForm.name}
              onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
              placeholder="如：全身燃脂4周模板"
            />
          </div>
          <div className="space-y-1.5">
            <Label>分类</Label>
            <Select
              value={templateForm.category}
              onChange={(e) => setTemplateForm({ ...templateForm, category: e.target.value })}
            >
              <option value="减脂">减脂</option>
              <option value="增肌">增肌</option>
              <option value="康复">康复</option>
              <option value="塑形">塑形</option>
              <option value="力量">力量</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>描述</Label>
            <Textarea
              value={templateForm.description}
              onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })}
              rows={3}
              placeholder="简要描述该模板的特点和适用人群..."
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
