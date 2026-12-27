import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom"
import { useAttendance } from "./attendance/useAttendance"
import DashboardLayout from "./attendance/DashboardLayout"
import DemoLogin from "./pages/DemoLogin"
import { StudentOverview, StudentHistory, StudentCorrections } from "./pages/StudentPages"
import { TeacherAttendance, TeacherRequests, TeacherReport } from "./pages/TeacherPages"
import { AdminOverview, AdminManage, AdminRecords, AdminLowAttendance, AdminAudit } from "./pages/AdminPages"
import "./App.css"

function RoleGate({ role }) {
  const { currentUser } = useAttendance()
  const location = useLocation()
  if (!currentUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (currentUser.role !== role) return <Navigate to={`/${currentUser.role}/overview`} replace />
  return <Outlet />
}

function HomeRedirect() {
  const { currentUser } = useAttendance()
  return <Navigate to={currentUser ? `/${currentUser.role}/overview` : "/login"} replace />
}

export default function App() {
  return <Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route path="/login" element={<DemoLogin />} />
    <Route element={<RoleGate role="student" />}><Route path="/student" element={<DashboardLayout />}><Route index element={<Navigate to="overview" replace />} /><Route path="overview" element={<StudentOverview />} /><Route path="history" element={<StudentHistory />} /><Route path="corrections" element={<StudentCorrections />} /></Route></Route>
    <Route element={<RoleGate role="teacher" />}><Route path="/teacher" element={<DashboardLayout />}><Route index element={<Navigate to="overview" replace />} /><Route path="overview" element={<TeacherAttendance />} /><Route path="requests" element={<TeacherRequests />} /><Route path="report" element={<TeacherReport />} /></Route></Route>
    <Route element={<RoleGate role="admin" />}><Route path="/admin" element={<DashboardLayout />}><Route index element={<Navigate to="overview" replace />} /><Route path="overview" element={<AdminOverview />} /><Route path="manage" element={<AdminManage />} /><Route path="records" element={<AdminRecords />} /><Route path="low-attendance" element={<AdminLowAttendance />} /><Route path="audit" element={<AdminAudit />} /></Route></Route>
    <Route path="*" element={<HomeRedirect />} />
  </Routes>
}
