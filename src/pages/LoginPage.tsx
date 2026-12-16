import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { errorMessage, User } from '../api';
import { Field } from '../components/Field';
import { useSession } from '../session';

export function LoginPage() {
  const { login } = useSession();
  const created = (useLocation().state as { created?: User } | null)?.created;
  const [email, setEmail] = useState(created?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h1>Entrar</h1>
      {created && (
        <p className="notice success" role="status">
          Conta criada: agência {created.account.agency}, conta {created.account.number}. Entre com
          a senha que você escolheu.
        </p>
      )}
      <Field
        label="E-mail"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Field
        label="Senha"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy}>
        {busy ? 'Entrando…' : 'Entrar'}
      </button>
      <p className="alt">
        Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
      </p>
    </form>
  );
}
