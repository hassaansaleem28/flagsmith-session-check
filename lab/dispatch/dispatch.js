import flagsmith from '@flagsmith/flagsmith';

const params = new URLSearchParams(location.search);
const decision = () => flagsmith.hasFeature('checkout_v2');
await flagsmith.init({
  environmentID: params.get('env'),
  api: 'http://127.0.0.1:38121/api/v1/',
  identity: 'synthetic-member'
});
const output = document.querySelector('output');
output.textContent = decision() ? 'Express' : 'Standard';
document.querySelector('button').addEventListener('click', async () => {
  await flagsmith.getFlags();
  const enabled = decision();
  console.info(JSON.stringify({event:'routing-decision', enabled}));
  if (params.has('live')) output.textContent = enabled ? 'Express' : 'Standard';
  document.querySelector('button').textContent = 'Synced';
});
