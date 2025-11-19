import { initRouter, rerenderRoute } from './router.js';
import { renderHeader } from './components/header.js';
import { renderFooter } from './components/footer.js';
import { subscribe } from './state.js';

function bootstrap() {
  const currentHash = window.location.hash || '#/';
  renderHeader(currentHash);
  renderFooter();
  initRouter((hash) => renderHeader(hash));
}

document.addEventListener('DOMContentLoaded', bootstrap);

subscribe(() => {
  renderHeader(window.location.hash || '#/');
  rerenderRoute();
});
