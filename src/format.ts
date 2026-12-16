const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dateTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

const MAX_DIGITS = 9;

export const formatMoney = (cents: number): string => currency.format(cents / 100);

export const formatDateTime = (iso: string): string => dateTime.format(new Date(iso));

/** Campo de valor no estilo dos bancos: os dígitos entram pela direita, a partir dos centavos. */
export const parseMoneyInput = (text: string): number =>
  Number(text.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITS));
