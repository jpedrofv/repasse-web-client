import { describe, expect, it } from 'vitest';
import { formatMoney, parseMoneyInput } from './format';

describe('valores em centavos', () => {
  it('formata em reais', () => {
    expect(formatMoney(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56');
  });

  it('lê o que foi digitado a partir dos centavos', () => {
    expect(parseMoneyInput('')).toBe(0);
    expect(parseMoneyInput('R$ 0,005')).toBe(5);
    expect(parseMoneyInput('R$ 1.234,56')).toBe(123456);
  });

  it('apagar o último dígito divide o valor por dez', () => {
    expect(parseMoneyInput('R$ 12,3')).toBe(123);
  });
});
