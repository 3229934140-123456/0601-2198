import { useState, useEffect, KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Input, Label, Textarea, Select } from '@/components/ui/Input';
import { Tag } from '@/components/ui/Tag';
import { useAppStore } from '@/store/useAppStore';
import { generateId } from '@/data/seedData';

interface MemberFormProps {
  open: boolean;
  onClose: () => void;
  editMember?: any;
}

const steps = [
  { title: '基础信息', key: 'basic' },
  { title: '训练目标', key: 'goal' },
  { title: '禁忌备注', key: 'restriction' }
];

export default function MemberForm({ open, onClose, editMember }: MemberFormProps) {
  const addMember = useAppStore((s) => s.addMember);
  const updateMember = useAppStore((s) => s.updateMember);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<any>({
    name: '',
    gender: '男',
    age: 25,
    phone: '',
    avatar: '',
    goal: '减脂',
    goalDetail: '',
    forbiddenExercises: [] as string[],
    notes: ''
  });
  const [forbiddenInput, setForbiddenInput] = useState('');

  useEffect(() => {
    if (editMember) {
      setFormData({
        name: editMember.name || '',
        gender: editMember.gender || '男',
        age: editMember.age || 25,
        phone: editMember.phone || '',
        avatar: editMember.avatar || '',
        goal: editMember.goal || '减脂',
        goalDetail: '',
        forbiddenExercises:
          editMember.contraindications
            ?.split(/[,，、]/)
            .map((s: string) => s.trim())
            .filter(Boolean) || [],
        notes: editMember.notes || ''
      });
    } else {
      setFormData({
        name: '',
        gender: '男',
        age: 25,
        phone: '',
        avatar: '',
        goal: '减脂',
        goalDetail: '',
        forbiddenExercises: [],
        notes: ''
      });
    }
    setCurrentStep(0);
  }, [editMember, open]);

  const updateField = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const addForbidden = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && forbiddenInput.trim()) {
      e.preventDefault();
      if (!formData.forbiddenExercises.includes(forbiddenInput.trim())) {
        updateField('forbiddenExercises', [...formData.forbiddenExercises, forbiddenInput.trim()]);
      }
      setForbiddenInput('');
    }
  };

  const removeForbidden = (item: string) => {
    updateField(
      'forbiddenExercises',
      formData.forbiddenExercises.filter((f: string) => f !== item)
    );
  };

  const handleSubmit = () => {
    const now = new Date().toISOString();
    const data = {
      name: formData.name,
      gender: formData.gender,
      age: Number(formData.age),
      phone: formData.phone,
      avatar: formData.avatar,
      goal: formData.goal,
      contraindications: formData.forbiddenExercises.join('、'),
      joinDate: editMember?.joinDate || new Date().toISOString().split('T')[0],
      lastTrainingDate: editMember?.lastTrainingDate,
      notes: formData.notes,
      createdAt: editMember?.createdAt || now,
      updatedAt: now
    };
    if (editMember) {
      updateMember(editMember.id, data);
    } else {
      addMember(data);
    }
    onClose();
  };

  const canNext = () => {
    if (currentStep === 0) return formData.name.trim();
    return true;
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={editMember ? '编辑会员' : '新建会员'}
      side="right"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          {steps.map((step, idx) => (
            <div key={step.key} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  idx < currentStep
                    ? 'bg-gradient-to-r from-blue-500 to-orange-500 text-white'
                    : idx === currentStep
                    ? 'bg-blue-500/20 text-blue-400 border-2 border-blue-500'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {idx < currentStep ? <Check className="w-4 h-4" /> : idx + 1}
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`w-8 h-0.5 mx-1 ${
                    idx < currentStep ? 'bg-blue-500' : 'bg-slate-700'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="text-center text-sm text-slate-400">
          步骤 {currentStep + 1}/{steps.length}：{steps[currentStep].title}
        </div>

        {currentStep === 0 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>姓名 *</Label>
              <Input
                value={formData.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="请输入会员姓名"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>性别</Label>
                <Select
                  value={formData.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                >
                  <option value="男">男</option>
                  <option value="女">女</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>年龄</Label>
                <Input
                  type="number"
                  value={formData.age}
                  onChange={(e) => updateField('age', e.target.value)}
                  min={10}
                  max={100}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>联系电话</Label>
              <Input
                value={formData.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="请输入手机号码"
              />
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>训练目标</Label>
              <Select
                value={formData.goal}
                onChange={(e) => updateField('goal', e.target.value)}
              >
                <option value="减脂">减脂</option>
                <option value="增肌">增肌</option>
                <option value="康复">康复</option>
                <option value="塑形">塑形</option>
                <option value="健康">健康维护</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>详细目标</Label>
              <Textarea
                value={formData.goalDetail}
                onChange={(e) => updateField('goalDetail', e.target.value)}
                placeholder="描述具体训练目标，如：3个月减重10kg、深蹲达到100kg等"
                rows={5}
              />
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>禁忌动作（按Enter添加）</Label>
              <div className="flex flex-wrap gap-2 mb-2 min-h-[40px]">
                {formData.forbiddenExercises.map((item: string, idx: number) => (
                  <Tag key={idx} onRemove={() => removeForbidden(item)}>
                    {item}
                  </Tag>
                ))}
              </div>
              <Input
                value={forbiddenInput}
                onChange={(e) => setForbiddenInput(e.target.value)}
                onKeyDown={addForbidden}
                placeholder="输入禁忌动作，如：深蹲、硬拉，按Enter添加"
              />
            </div>
            <div className="space-y-1.5">
              <Label>备注</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="其他需要注意的信息..."
                rows={4}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
          <Button
            variant="secondary"
            onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
            disabled={currentStep === 0}
          >
            <ChevronLeft className="w-4 h-4" />
            上一步
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button onClick={() => setCurrentStep((s) => s + 1)} disabled={!canNext()}>
              下一步
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={!formData.name.trim()}>
              <Check className="w-4 h-4" />
              {editMember ? '保存修改' : '创建会员'}
            </Button>
          )}
        </div>
      </div>
    </Drawer>
  );
}
