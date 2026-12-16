// Percorre o fluxo completo pela mesma porta que o navegador usa.
// Uso: node scripts/smoke-test.mjs [url]
import assert from 'node:assert/strict';

const baseUrl = process.argv[2] ?? 'http://localhost:8080';
const run = Date.now();

async function call(method, path, { token, body, expect = 200 } = {}) {
  const response = await fetch(`${baseUrl}/api${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const payload = await response.json().catch(() => undefined);
  assert.equal(response.status, expect, `${method} ${path}: ${JSON.stringify(payload)}`);
  return payload;
}

async function newUser(name) {
  const credentials = { email: `${name.toLowerCase()}.${run}@exemplo.com`, password: 'segredo1' };
  const user = await call('POST', '/users', { body: { name, ...credentials }, expect: 201 });
  const { accessToken } = await call('POST', '/auth/login', { body: credentials });
  return { ...user, ...credentials, token: accessToken };
}

async function waitForPayment(id, token) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const response = await fetch(`${baseUrl}/api/payments/${id}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (response.ok) return response.json();
    assert.equal(response.status, 404);
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Pagamento ${id} não foi processado a tempo`);
}

const ana = await newUser('Ana');
const bruno = await newUser('Bruno');
const carla = await newUser('Carla');
console.log('ok  cadastro e login');

await call('POST', '/users', {
  body: { name: 'Ana', email: ana.email, password: 'segredo1' },
  expect: 409,
});
await call('POST', '/auth/login', { body: { email: ana.email, password: 'errada' }, expect: 401 });
await call('GET', '/payments/received', { expect: 401 });
console.log('ok  e-mail repetido, senha errada e falta de token são recusados');

const recipients = await call('GET', '/users/recipients', { token: ana.token });
assert(recipients.some(({ id }) => id === bruno.id));
assert(!recipients.some(({ id }) => id === ana.id));

const { id } = await call('POST', '/payments', {
  token: ana.token,
  body: { payeeId: bruno.id, amountInCents: 4890, description: 'Almoço' },
  expect: 202,
});
await waitForPayment(id, ana.token);

const [received] = await call('GET', '/payments/received', { token: bruno.token });
assert.equal(received.id, id);
assert.equal(received.payerId, ana.id);
assert.equal(received.amountInCents, 4890);
assert.equal((await call('GET', '/payments/sent', { token: ana.token })).length, 1);
console.log('ok  pagamento passou pela fila e chegou ao destinatário');

await call('GET', `/payments/${id}`, { token: carla.token, expect: 404 });
assert.equal((await call('GET', '/payments/received', { token: carla.token })).length, 0);
console.log('ok  terceiros não veem o pagamento');

const updated = await call('PUT', '/users/me', {
  token: ana.token,
  body: { name: 'Ana Lima', email: ana.email, password: 'nova-senha' },
});
assert.equal(updated.name, 'Ana Lima');
await call('POST', '/auth/login', { body: { email: ana.email, password: 'nova-senha' } });
console.log('ok  alteração de dados e senha');
