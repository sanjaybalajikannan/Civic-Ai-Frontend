import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

// Apply saved dark mode theme on initial load
const saved = localStorage.getItem('theme')
if (saved === 'dark') document.documentElement.classList.add('dark')
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Services from './pages/Services'
import ServiceDetail from './pages/ServiceDetail'
import Onboarding from './pages/Onboarding'
import Eligibility from './pages/Eligibility'
import AiAdvisor from './pages/AiAdvisor'
import Applications from './pages/Applications'
import ApplicationDetail from './pages/ApplicationDetail'
import Admin from './pages/Admin'
import Jobs from './pages/Jobs'
import JobDetail from './pages/JobDetail'
import UserManagement from './pages/UserManagement'
import Profile from './pages/Profile'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('accessToken')
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/onboarding" element={<PrivateRoute><Onboarding /></PrivateRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/services" element={<PrivateRoute><Services /></PrivateRoute>} />
        <Route path="/services/:serviceCode" element={<PrivateRoute><ServiceDetail /></PrivateRoute>} />
        <Route path="/eligibility/:serviceCode" element={<PrivateRoute><Eligibility /></PrivateRoute>} />
        <Route path="/ai" element={<PrivateRoute><AiAdvisor /></PrivateRoute>} />
        <Route path="/applications" element={<PrivateRoute><Applications /></PrivateRoute>} />
        <Route path="/applications/:applicationId" element={<PrivateRoute><ApplicationDetail /></PrivateRoute>} />
        <Route path="/admin" element={<PrivateRoute><Admin /></PrivateRoute>} />
        <Route path="/jobs" element={<PrivateRoute><Jobs /></PrivateRoute>} />
        <Route path="/jobs/:jobCode" element={<PrivateRoute><JobDetail /></PrivateRoute>} />
        <Route path="/admin/users" element={<PrivateRoute><UserManagement /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
