import { FormEvent, useState } from 'react';
import { errorMessage } from '../api';
import { Field } from '../components/Field';
import { useAuthenticated } from '../session';

export function ProfilePage() {
  const { user, api, setUser } = useAuthenticated();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      const updated = await api.updateMe({ name, email, password: password || undefined });
      setUser(updated);
      setName(updated.name);
      setEmail(updated.email);
      setPassword('');
      setSaved(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form card" onSubmit={submit}>
      <h1>Meus dados</h1>
      <p className="muted">
        Agência {user.account.agency}, conta {user.account.number}
      </p>
      <Field
        label="Nome"
        autoComplete="name"
        required
        maxLength={100}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Field
        label="E-mail"
        type="email"
        autoComplete="email"
        required
        maxLength={160}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Field
        label="Nova senha"
        type="password"
        autoComplete="new-password"
        minLength={6}
        maxLength={72}
        hint="Deixe em branco para manter a senha atual."
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      {saved && (
        <p className="notice success" role="status">
          Dados atualizados.
        </p>
      )}
      <button type="submit" disabled={busy}>
        {busy ? 'Salvando…' : 'Salvar alterações'}
      </button>
    </form>
  );
}
