import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from '@/components/layout/MainLayout'
import RequireData from '@/components/layout/RequireData'
import { PublicOnly, RequireAuth } from '@/components/auth/RouteGuards'
import { ToastProvider } from '@/components/ui'
import { EmployeeProvider } from '@/context/EmployeeContext'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import Login from '@/pages/auth/Login'

// Pages load on demand so the first screen doesn't download charts, the
// assistant or forms it isn't showing. MainLayout supplies the Suspense fallback.
const Register = lazy(() => import('@/pages/auth/Register'))
const Dashboard = lazy(() => import('@/pages/Dashboard'))
const EmployeeList = lazy(() => import('@/pages/employees/EmployeeList'))
const EmployeeCreate = lazy(() => import('@/pages/employees/EmployeeCreate'))
const EmployeeDetails = lazy(() => import('@/pages/employees/EmployeeDetails'))
const EmployeeEdit = lazy(() => import('@/pages/employees/EmployeeEdit'))
const DepartmentList = lazy(() => import('@/pages/departments/DepartmentList'))
const DepartmentDetails = lazy(() => import('@/pages/departments/DepartmentDetails'))
const OrgChart = lazy(() => import('@/pages/OrgChart'))
const AiAssistant = lazy(() => import('@/pages/AiAssistant'))
const Settings = lazy(() => import('@/pages/Settings'))
const DesignSystem = lazy(() => import('@/pages/DesignSystem'))
const NotFound = lazy(() => import('@/pages/NotFound'))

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
                    <Route element={<RequireData />}>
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
                      <Route path="org-chart" element={<OrgChart />} />
                    </Route>
                    <Route path="ai-assistant" element={<AiAssistant />} />
                    <Route path="settings" element={<Settings />} />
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
