import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { errorMessage, publicApi } from '../api';
import { Field } from '../components/Field';

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const created = await publicApi.register({ name, email, password });
      navigate('/entrar', { state: { created } });
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h1>Criar conta</h1>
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
        label="Senha"
        type="password"
        autoComplete="new-password"
        required
        minLength={6}
        maxLength={72}
        hint="Pelo menos 6 caracteres. Use uma senha só para esta demonstração."
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy}>
        {busy ? 'Criando…' : 'Criar conta'}
      </button>
      <p className="alt">
        O número da conta é gerado no cadastro. Já tem uma? <Link to="/entrar">Entrar</Link>
      </p>
    </form>
  );
}
