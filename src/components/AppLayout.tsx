import { NavLink, Outlet } from 'react-router-dom';
import { useSession } from '../session';
import { Logo } from './Logo';

export function AppLayout() {
  const { session, logout } = useSession();
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Logo />
          <nav aria-label="Principal">
            <NavLink to="/recebidos">Recebidos</NavLink>
            <NavLink to="/enviados">Enviados</NavLink>
            <NavLink to="/pagar">Pagar</NavLink>
            <NavLink to="/meus-dados">Meus dados</NavLink>
          </nav>
          <div className="who">
            <span>
              <strong>{session?.user.name}</strong>
              <small>Conta {session?.user.account.number}</small>
            </span>
            <button type="button" className="link" onClick={logout}>
              Sair
            </button>
          </div>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
