import flagsmith from '@flagsmith/flagsmith';

const params = new URLSearchParams(location.search);
const mode = params.get('mode');
const read = () => flagsmith.hasFeature('checkout_v2');
function render() {
  document.querySelector('#checkout').textContent = read() ? 'New checkout' : 'Original checkout';
}
await flagsmith.init({
  environmentID: params.get('env'),
  api: 'http://127.0.0.1:38121/api/v1/',
  identity: 'synthetic-member',
  onChange() {
    if (mode !== 'snapshot') render();
  }
});
render();
window.lab = { read, refresh: () => flagsmith.getFlags() };
