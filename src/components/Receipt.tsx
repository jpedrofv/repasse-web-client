import { ReactNode } from 'react';
import { formatMoney } from '../format';

interface ReceiptProps {
  title: ReactNode;
  amountInCents: number;
  rows: [label: string, value: string][];
}

export function Receipt({ title, amountInCents, rows }: ReceiptProps) {
  return (
    <div className="receipt">
      <p className="receipt-title">{title}</p>
      <p className="receipt-amount">{formatMoney(amountInCents)}</p>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
