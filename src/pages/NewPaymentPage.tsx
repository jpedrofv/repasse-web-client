import { FormEvent, SyntheticEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Api, ApiError, errorMessage, Recipient } from '../api';
import { Field } from '../components/Field';
import { Receipt } from '../components/Receipt';
import { formatMoney, parseMoneyInput } from '../format';
import { useAuthenticated } from '../session';

const POLL_MS = 1_000;
const MAX_POLLS = 15;

type Status = 'processing' | 'done' | 'delayed';

interface Submitted {
  id: string;
  payeeName: string;
  amountInCents: number;
  description: string;
}

export function NewPaymentPage() {
  const { api } = useAuthenticated();
  const [submitted, setSubmitted] = useState<Submitted | null>(null);

  return submitted ? (
    <PaymentStatus api={api} payment={submitted} onRestart={() => setSubmitted(null)} />
  ) : (
    <PaymentForm api={api} onSubmitted={setSubmitted} />
  );
}

/** Os dígitos entram pela direita; com o cursor no meio do texto, o valor sairia errado. */
function keepCaretAtEnd({ currentTarget: input }: SyntheticEvent<HTMLInputElement>) {
  const end = input.value.length;
  if (input.selectionStart === input.selectionEnd && input.selectionEnd !== end) {
    input.setSelectionRange(end, end);
  }
}

function PaymentForm({
  api,
  onSubmitted,
}: {
  api: Api;
  onSubmitted: (payment: Submitted) => void;
}) {
  const [recipients, setRecipients] = useState<Recipient[] | null>(null);
  const [payeeId, setPayeeId] = useState('');
  const [amountInCents, setAmountInCents] = useState(0);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.recipients().then(setRecipients, (e) => setError(errorMessage(e)));
  }, [api]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const payee = recipients?.find((recipient) => recipient.id === payeeId);
    if (!payee) return;
    if (amountInCents === 0) {
      setError('Informe um valor maior que zero.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { id } = await api.pay({ payeeId, amountInCents, description });
      onSubmitted({ id, payeeName: payee.name, amountInCents, description });
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <form className="form card" onSubmit={submit}>
      <h1>Novo pagamento</h1>
      <div className="field">
        <label htmlFor="payee">Para quem</label>
        <select
          id="payee"
          required
          disabled={!recipients?.length}
          value={payeeId}
          onChange={(e) => setPayeeId(e.target.value)}
        >
          <option value="">Escolha uma pessoa</option>
          {recipients?.map(({ id, name, account }) => (
            <option key={id} value={id}>
              {name} (conta {account.number})
            </option>
          ))}
        </select>
        {recipients?.length === 0 && (
          <small className="hint">
            Ninguém mais tem conta ainda. Cadastre outro usuário para enviar um pagamento.
          </small>
        )}
      </div>
      <Field
        label="Valor"
        className="money"
        inputMode="numeric"
        value={formatMoney(amountInCents)}
        onChange={(e) => setAmountInCents(parseMoneyInput(e.target.value))}
        onSelect={keepCaretAtEnd}
      />
      <Field
        label="Descrição (opcional)"
        maxLength={140}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy || !recipients?.length}>
        {busy ? 'Enviando…' : 'Pagar'}
      </button>
    </form>
  );
}

const STATUS_TEXT: Record<Status, string> = {
  processing: 'Processando pagamento…',
  done: 'Pagamento enviado',
  delayed: 'Pagamento na fila',
};

/** O pagamento é assíncrono: consulta até a fila terminar de processar. */
function PaymentStatus({
  api,
  payment,
  onRestart,
}: {
  api: Api;
  payment: Submitted;
  onRestart: () => void;
}) {
  const [status, setStatus] = useState<Status>('processing');

  useEffect(() => {
    let active = true;
    const poll = async () => {
      for (let attempt = 0; active && attempt < MAX_POLLS; attempt++) {
        try {
          await api.payment(payment.id);
          if (active) setStatus('done');
          return;
        } catch (e) {
          // 404 é esperado enquanto a mensagem não foi consumida.
          if (!(e instanceof ApiError) || e.status === 401) return;
        }
        await new Promise((resolve) => setTimeout(resolve, POLL_MS));
      }
      if (active) setStatus('delayed');
    };
    void poll();
    return () => {
      active = false;
    };
  }, [api, payment.id]);

  const rows: [string, string][] = [['Para', payment.payeeName]];
  if (payment.description.trim()) rows.push(['Descrição', payment.description]);

  return (
    <div className="result" data-status={status}>
      <Receipt
        title={<span role="status">{STATUS_TEXT[status]}</span>}
        amountInCents={payment.amountInCents}
        rows={rows}
      />
      {status === 'delayed' && (
        <p className="notice">
          Seu pedido foi aceito e será processado assim que possível. Acompanhe em Enviados.
        </p>
      )}
      <div className="actions">
        <button type="button" onClick={onRestart}>
          Fazer outro pagamento
        </button>
        <Link to="/enviados">Ver enviados</Link>
      </div>
    </div>
  );
}
