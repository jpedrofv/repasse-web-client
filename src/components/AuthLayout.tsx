import { Outlet } from 'react-router-dom';
import { Logo } from './Logo';
import { Receipt } from './Receipt';

export function AuthLayout() {
  return (
    <div className="auth">
      <aside className="auth-aside">
        <Logo />
        <div className="auth-sample" aria-hidden="true">
          <Receipt
            title="Pagamento recebido"
            amountInCents={4890}
            rows={[
              ['De', 'Bruno Costa'],
              ['Para', 'Ana Lima'],
              ['Descrição', 'Almoço de sexta'],
            ]}
          />
        </div>
        <p className="auth-pitch">Acerte as contas com quem você conhece.</p>
      </aside>
      <main className="auth-main">
        <Outlet />
      </main>
    </div>
  );
}
