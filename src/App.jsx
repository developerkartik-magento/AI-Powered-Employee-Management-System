import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Settings } from 'lucide-react'
import MainLayout from '@/components/layout/MainLayout'
import { PublicOnly, RequireAuth } from '@/components/auth/RouteGuards'
import { ToastProvider } from '@/components/ui'
import { EmployeeProvider } from '@/context/EmployeeContext'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import Dashboard from '@/pages/Dashboard'
import EmployeeList from '@/pages/employees/EmployeeList'
import EmployeeCreate from '@/pages/employees/EmployeeCreate'
import EmployeeDetails from '@/pages/employees/EmployeeDetails'
import EmployeeEdit from '@/pages/employees/EmployeeEdit'
import DepartmentList from '@/pages/departments/DepartmentList'
import DepartmentDetails from '@/pages/departments/DepartmentDetails'
import AiAssistant from '@/pages/AiAssistant'
import PlaceholderPage from '@/pages/PlaceholderPage'
import DesignSystem from '@/pages/DesignSystem'
import NotFound from '@/pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
      <ToastProvider>
      <AuthProvider>
        <EmployeeProvider>
          <Routes>
            <Route element={<PublicOnly />}>
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
            </Route>
            <Route element={<RequireAuth />}>
            <Route element={<MainLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="employees">
                <Route index element={<EmployeeList />} />
                <Route path="new" element={<EmployeeCreate />} />
                <Route path=":id" element={<EmployeeDetails />} />
                <Route path=":id/edit" element={<EmployeeEdit />} />
              </Route>
              <Route path="departments">
                <Route index element={<DepartmentList />} />
                <Route path=":code" element={<DepartmentDetails />} />
              </Route>
              <Route path="ai-assistant" element={<AiAssistant />} />
              <Route path="settings" element={<PlaceholderPage title="Settings" description="Workspace and account preferences." icon={Settings} />} />
              <Route path="design-system" element={<DesignSystem />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            </Route>
          </Routes>
        </EmployeeProvider>
      </AuthProvider>
      </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
