import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { PageContainer } from "@/components/layout/PageContainer";
import MembersPage from "@/pages/MembersPage";
import PlansPage from "@/pages/PlansPage";
import RecordsPage from "@/pages/RecordsPage";
import AssessmentsPage from "@/pages/AssessmentsPage";
import CalendarPage from "@/pages/CalendarPage";

export default function App() {
  return (
    <Router>
      <div className="flex h-screen overflow-hidden bg-slate-950">
        <Sidebar />
        <div className="flex-1 overflow-auto">
          <PageContainer>
            <Routes>
              <Route path="/" element={<Navigate to="/members" replace />} />
              <Route path="/members" element={<MembersPage />} />
              <Route path="/plans" element={<PlansPage />} />
              <Route path="/records" element={<RecordsPage />} />
              <Route path="/assessments" element={<AssessmentsPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
            </Routes>
          </PageContainer>
        </div>
      </div>
    </Router>
  );
}
