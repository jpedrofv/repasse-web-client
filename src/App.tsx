import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { AuthLayout } from './components/AuthLayout';
import { LoginPage } from './pages/LoginPage';
import { NewPaymentPage } from './pages/NewPaymentPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { useSession } from './session';

export function App() {
  const { session } = useSession();

  if (!session) {
    return (
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/entrar" element={<LoginPage />} />
          <Route path="/cadastro" element={<RegisterPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/entrar" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/recebidos" element={<PaymentsPage key="received" kind="received" />} />
        <Route path="/enviados" element={<PaymentsPage key="sent" kind="sent" />} />
        <Route path="/pagar" element={<NewPaymentPage />} />
        <Route path="/meus-dados" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/recebidos" replace />} />
    </Routes>
  );
}
