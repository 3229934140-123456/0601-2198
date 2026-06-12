## 1. 架构设计

```mermaid
graph TB
    subgraph "前端应用层"
        A["React 18 SPA"] --> B["React Router 路由"]
        A --> C["Zustand 状态管理"]
        A --> D["Tailwind CSS 样式系统"]
    end
    
    subgraph "业务模块层"
        E["会员管理模块"] --> C
        F["训练计划模块"] --> C
        G["课后记录模块"] --> C
        H["体测对比模块"] --> C
        I["预约日历模块"] --> C
    end
    
    subgraph "数据持久化层"
        J["localStorage 本地存储"] --> K["数据序列化/加密"]
        C --> J
    end
    
    subgraph "UI组件层"
        L["Lucide 图标库"]
        M["Recharts 图表库"]
        N["自定义业务组件"]
    end
    
    D --> L
    D --> M
    D --> N
    E --> N
    F --> N
    G --> N
    H --> M
    I --> N
```

## 2. 技术选型说明

- **前端框架**：React 18 + TypeScript 5 — 类型安全，组件化开发，社区生态成熟
- **构建工具**：Vite 5 — 极速冷启动与热更新，开发体验优秀
- **样式方案**：Tailwind CSS 3 — 原子化CSS，快速构建一致性UI
- **状态管理**：Zustand — 轻量级store，API简洁，避免Redux样板代码
- **路由方案**：React Router DOM 6 — 声明式路由，支持嵌套路由
- **图表库**：Recharts — 基于React的图表组件，体测趋势图开箱即用
- **图标库**：Lucide React — 现代化线性图标，与暗色主题完美契合
- **数据持久化**：localStorage + JSON序列化 — 纯前端方案，无需后端服务
- **日期处理**：原生 Date API + 工具函数封装 — 避免引入大型日期库

## 3. 路由定义

| 路由路径 | 页面组件 | 页面用途 |
|----------|----------|----------|
| `/` | 重定向至 `/members` | 应用根路径 |
| `/members` | `MembersPage` | 会员列表主页，展示所有会员卡片 |
| `/members/new` | `MembersPage` + Modal | 新建会员弹窗 |
| `/members/:id` | `MemberDetailPage` | 会员详情（可切换到子模块） |
| `/plans` | `PlansPage` | 训练计划编排主页 |
| `/plans/:memberId` | `PlansPage` | 指定会员的训练计划视图 |
| `/records` | `RecordsPage` | 课后记录主页，今日课程列表 |
| `/records/new/:bookingId` | `RecordsPage` + Modal | 基于预约新建课后记录 |
| `/assessments` | `AssessmentsPage` | 体测对比主页，会员列表+图表 |
| `/assessments/:memberId` | `AssessmentsPage` | 指定会员的体测趋势详情 |
| `/calendar` | `CalendarPage` | 预约日历主页，月/周视图 |

## 4. 数据模型定义

### 4.1 ER 图

```mermaid
erDiagram
    MEMBER ||--o{ TRAINING_PLAN : has
    MEMBER ||--o{ CLASS_RECORD : has
    MEMBER ||--o{ ASSESSMENT : has
    MEMBER ||--o{ BOOKING : has
    TRAINING_PLAN ||--o{ PLAN_EXERCISE : contains
    CLASS_RECORD ||--o{ RECORD_SET : has
    CLASS_RECORD ||--o{ PHOTO : has
    BOOKING ||--o| CLASS_RECORD : generates
    PLAN_TEMPLATE ||--o{ TEMPLATE_EXERCISE : contains

    MEMBER {
        string id PK
        string name
        string gender
        int age
        string phone
        string avatar
        string goal
        string contraindications
        date joinDate
        string notes
    }

    TRAINING_PLAN {
        string id PK
        string memberId FK
        string name
        int weekNumber
        date startDate
        date endDate
        string status
    }

    PLAN_EXERCISE {
        string id PK
        string planId FK
        string name
        string muscleGroup
        int sets
        int reps
        string weight
        int rpe
        int dayOfWeek
        int orderIndex
        string notes
    }

    CLASS_RECORD {
        string id PK
        string memberId FK
        string bookingId FK
        date date
        int duration
        float completionRate
        int overallRPE
        string summary
    }

    RECORD_SET {
        string id PK
        string recordId FK
        string exerciseName
        int setNumber
        float actualWeight
        int actualReps
        int rpe
        boolean completed
    }

    ASSESSMENT {
        string id PK
        string memberId FK
        date date
        float height
        float weight
        float bmi
        float bodyFat
        float muscleMass
        float waist
        float chest
        float hips
        string nextReminder
    }

    BOOKING {
        string id PK
        string memberId FK
        date date
        string startTime
        string endTime
        string status
        boolean isMakeup
        string makeupFor
        string notes
    }

    PHOTO {
        string id PK
        string recordId FK
        string dataUrl
        string caption
        datetime uploadedAt
    }

    PLAN_TEMPLATE {
        string id PK
        string name
        string category
        string description
    }

    TEMPLATE_EXERCISE {
        string id PK
        string templateId FK
        string name
        string muscleGroup
        int sets
        int reps
        string weight
        int rpe
        int dayOfWeek
    }
```

### 4.2 初始化数据（Mock Data）

应用启动时，将通过 zustand store 的 initialState 注入以下演示数据：
- 3 名示例会员（不同目标类型：减脂/增肌/康复）
- 每人 1-2 份训练计划
- 每人 3-5 条历史体测记录（跨越 2-3 个月）
- 未来 2 周的预约排期（含 1 个冲突示例、1 个请假示例）
- 2 个常用训练计划模板（全身燃脂/上肢力量）

## 5. 状态管理结构

```
useAppStore (Zustand)
├── members: Member[]          # 会员列表
├── plans: TrainingPlan[]      # 训练计划
├── records: ClassRecord[]     # 课后记录
├── assessments: Assessment[]  # 体测记录
├── bookings: Booking[]        # 预约记录
├── templates: PlanTemplate[]  # 计划模板
├── photos: Photo[]            # 训练照片
│
├── currentMemberId: string|null   # 当前选中会员
├── currentDate: Date              # 当前操作日期
├── calendarView: 'month'|'week'   # 日历视图
│
├── Actions
│   ├── addMember / updateMember / deleteMember
│   ├── addPlan / updatePlan / duplicatePlan / applyTemplate
│   ├── addRecord / updateRecord / deleteRecord
│   ├── addAssessment / getAssessmentTrend
│   ├── addBooking / updateBooking / cancelBooking / markLeave
│   ├── addPhoto / deletePhoto
│   ├── saveTemplate / deleteTemplate
│   └── exportMemberSummary(memberId): string (CSV/JSON)
│
└── persist middleware → localStorage
    └── 黑名单: currentMemberId, currentDate, calendarView（运行时状态不持久化）
```

## 6. 项目目录结构

```
src/
├── main.tsx                    # 应用入口
├── App.tsx                     # 根组件 + 路由配置
├── index.css                   # Tailwind 基础样式 + 自定义 CSS 变量
├──
├── types/                      # TypeScript 类型定义
│   └── index.ts                # 所有接口 & 类型导出
├──
├── store/                      # Zustand 状态管理
│   └── useAppStore.ts          # 全局 store + 持久化
├──
├── pages/                      # 页面级组件
│   ├── MembersPage.tsx         # 会员列表页
│   ├── PlansPage.tsx           # 训练计划页
│   ├── RecordsPage.tsx         # 课后记录页
│   ├── AssessmentsPage.tsx     # 体测对比页
│   └── CalendarPage.tsx        # 预约日历页
├──
├── components/                 # 可复用业务组件
│   ├── layout/
│   │   ├── Sidebar.tsx         # 侧边导航栏
│   │   ├── Header.tsx          # 顶部状态栏
│   │   └── PageContainer.tsx   # 页面容器模板
│   ├── members/
│   │   ├── MemberCard.tsx      # 会员卡片
│   │   ├── MemberForm.tsx      # 会员表单弹窗
│   │   └── MemberSearch.tsx    # 搜索筛选栏
│   ├── plans/
│   │   ├── WeekTimeline.tsx    # 周日时间轴
│   │   ├── ExerciseCard.tsx    # 动作卡片
│   │   ├── ExerciseLibrary.tsx # 动作库抽屉
│   │   └── TemplatePicker.tsx  # 模板选择器
│   ├── records/
│   │   ├── RecordTimeline.tsx  # 训练记录时间轴
│   │   ├── SetEditor.tsx       # 组数编辑器
│   │   ├── RpeSlider.tsx       # RPE滑杆
│   │   └── PhotoUploader.tsx   # 照片上传组件
│   ├── assessments/
│   │   ├── AssessmentForm.tsx  # 体测录入表单
│   │   ├── TrendChart.tsx      # 趋势折线图
│   │   ├── BodyDashboard.tsx   # 数据仪表盘
│   │   └── ReminderBadge.tsx   # 复测提醒徽章
│   ├── calendar/
│   │   ├── MonthView.tsx       # 月历视图
│   │   ├── WeekView.tsx        # 周视图时间轴
│   │   ├── BookingModal.tsx    # 预约编辑弹窗
│   │   ├── ConflictAlert.tsx   # 冲突警告条
│   │   └── LeavePicker.tsx     # 请假/补课选择器
│   └── ui/                     # 基础UI组件
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Modal.tsx
│       ├── Drawer.tsx
│       ├── Input.tsx
│       ├── Select.tsx
│       ├── Badge.tsx
│       └── Tag.tsx
├──
├── utils/                      # 工具函数
│   ├── date.ts                 # 日期格式化与计算
│   ├── storage.ts              # localStorage 封装
│   ├── export.ts               # 数据导出（CSV/JSON）
│   └── id.ts                   # 唯一ID生成器
└──
└── data/                       # Mock 初始数据
    └── seedData.ts             # 演示数据生成
```
