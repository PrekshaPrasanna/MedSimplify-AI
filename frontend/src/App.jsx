import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./hooks/useAuth.jsx";
import AuthPage from "./pages/AuthPage";
import DashboardLayout from "./pages/DashboardLayout";
import FirstAidPage from "./pages/FirstAidPage";
import LandingPage from "./pages/LandingPage";
import PrescriptionPage from "./pages/PrescriptionPage";
import ReportPage from "./pages/ReportPage";
import ProfilePage from "./pages/ProfilePage";
import DashboardPage from "./pages/DashboardPage";

import { PrivacyProvider } from "./context/PrivacyContext.jsx";

export default function App() {
  return (
    <PrivacyProvider>
      <AuthProvider>
        <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="prescriptions" element={<PrescriptionPage />} />
          <Route path="reports" element={<ReportPage />} />
          <Route path="first-aid" element={<FirstAidPage />} />
          <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </PrivacyProvider>
  );
}
