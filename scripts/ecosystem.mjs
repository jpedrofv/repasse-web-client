// Sobe ou derruba os seis repositórios do Repasse, lado a lado na mesma pasta.
// Uso: node scripts/ecosystem.mjs up | down
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const GITHUB = 'https://github.com/jpedrofv';
const NETWORK = 'repasse';
// Na ordem de dependência: o RabbitMQ sobe junto com o payments-service.
const BACKENDS = [
  'repasse-payments-service',
  'repasse-payment-solicitation-service',
  'repasse-users-service',
  'repasse-bff-users',
  'repasse-bff-payments',
];

const webClient = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const workspace = resolve(webClient, '..');
const folders = [...BACKENDS.map((name) => resolve(workspace, name)), webClient];

const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'inherit' });

function up() {
  for (const name of BACKENDS) {
    if (!existsSync(resolve(workspace, name))) {
      run('git', ['clone', `${GITHUB}/${name}.git`], workspace);
    }
  }
  const networks = execFileSync('docker', ['network', 'ls', '--format', '{{.Name}}'], {
    encoding: 'utf8',
  });
  if (!networks.split(/\r?\n/).includes(NETWORK)) {
    run('docker', ['network', 'create', NETWORK]);
  }
  for (const folder of folders) {
    run('docker', ['compose', 'up', '--build', '--detach', '--wait'], folder);
  }
  console.log('\nRepasse no ar em http://localhost:8080');
}

function down() {
  for (const folder of folders.toReversed().filter((folder) => existsSync(folder))) {
    run('docker', ['compose', 'down'], folder);
  }
}

const action = { up, down }[process.argv[2]];
if (!action) {
  console.error('Uso: node scripts/ecosystem.mjs up | down');
  process.exit(1);
}
action();
