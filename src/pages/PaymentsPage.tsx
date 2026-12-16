import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage, Payment, Recipient } from '../api';
import { formatDateTime, formatMoney } from '../format';
import { useAuthenticated } from '../session';

const REFRESH_MS = 5_000;

const TEXTS = {
  received: {
    title: 'Pagamentos recebidos',
    total: 'Total recebido',
    from: 'De',
    empty: 'Você ainda não recebeu nenhum pagamento.',
  },
  sent: {
    title: 'Pagamentos enviados',
    total: 'Total enviado',
    from: 'Para',
    empty: 'Você ainda não enviou nenhum pagamento.',
  },
};

interface Data {
  payments: Payment[];
  people: Map<string, Recipient>;
}

export function PaymentsPage({ kind }: { kind: 'received' | 'sent' }) {
  const { api } = useAuthenticated();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const texts = TEXTS[kind];

  // O domínio de pagamentos só conhece ids; os nomes vêm do domínio de usuários.
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [payments, people] = await Promise.all([api[kind](), api.recipients()]);
        if (!active) return;
        setData({ payments, people: new Map(people.map((person) => [person.id, person])) });
        setError('');
      } catch (e) {
        if (active) setError(errorMessage(e));
      }
    };
    void load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [api, kind]);

  return (
    <>
      <div className="page-head">
        <h1>{texts.title}</h1>
        <Link className="button" to="/pagar">
          Novo pagamento
        </Link>
      </div>
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      {!data && !error && <p className="muted">Carregando…</p>}
      {data?.payments.length === 0 && <p className="empty">{texts.empty}</p>}
      {data && data.payments.length > 0 && (
        <section className="ledger">
          <p className="ledger-total">
            <span>{texts.total}</span>
            <strong>
              {formatMoney(data.payments.reduce((sum, p) => sum + p.amountInCents, 0))}
            </strong>
          </p>
          <ul>
            {data.payments.map((payment) => {
              const person = data.people.get(
                kind === 'received' ? payment.payerId : payment.payeeId,
              );
              return (
                <li key={payment.id}>
                  <div>
                    <p className="ledger-name">
                      <span className="muted">{texts.from}</span>{' '}
                      {person?.name ?? 'Usuário não encontrado'}
                    </p>
                    <p className="muted">
                      {payment.description && `${payment.description} · `}
                      <time dateTime={payment.requestedAt}>
                        {formatDateTime(payment.requestedAt)}
                      </time>
                    </p>
                  </div>
                  <span className={`ledger-amount ${kind}`}>
                    {formatMoney(payment.amountInCents)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
