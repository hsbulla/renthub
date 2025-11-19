import { state, logout } from '../state.js';
import { showToast } from './ui.js';

const navItems = [
  { label: 'Каталог', hash: '#/catalog' },
  { label: 'Как это работает', hash: '#/about' },
  { label: 'Для арендодателей', hash: '#/dashboard-owner' },
  { label: 'Войти', hash: '#/auth', guestOnly: true }
];

function renderHeader(activeHash = '#/') {
  const headerEl = document.getElementById('site-header');
  if (!headerEl) return;
  const currentUser = state.currentUser;
  const wrapper = document.createElement('div');
  wrapper.className = 'site-header-inner';

  const nav = document.createElement('nav');
  nav.innerHTML = `
    <div class="logo" role="link" tabindex="0">
      <div class="logo-icon">⛏</div>
      <span>RentHub</span>
    </div>
    <div class="nav-links"></div>
    <div class="nav-cta"></div>
  `;
  nav.querySelector('.logo').addEventListener('click', () => {
    window.location.hash = '#/';
  });

  const linksContainer = nav.querySelector('.nav-links');
  navItems.forEach((item) => {
    if (item.guestOnly && currentUser) return;
    if (!item.guestOnly && item.hash === '#/auth' && currentUser) return;
    const link = document.createElement('a');
    link.href = item.hash;
    link.textContent = item.label;
    if (activeHash.startsWith(item.hash)) {
      link.classList.add('active');
    }
    linksContainer.appendChild(link);
  });

  const cta = nav.querySelector('.nav-cta');
  if (currentUser) {
    const ghost = document.createElement('button');
    ghost.className = 'btn btn-secondary';
    ghost.textContent = 'Выйти';
    ghost.addEventListener('click', () => {
      logout();
      showToast('Вы вышли из аккаунта', 'info');
      window.location.hash = '#/';
    });
    const profile = document.createElement('div');
    profile.style.display = 'flex';
    profile.style.flexDirection = 'column';
    profile.style.fontSize = '13px';
    profile.innerHTML = `<strong>${currentUser.name}</strong><span style="color:var(--color-text-secondary);">${currentUser.role === 'renter' ? 'Арендатор' : 'Арендодатель'}</span>`;
    cta.append(profile, ghost);
  } else {
    const loginBtn = document.createElement('a');
    loginBtn.className = 'btn btn-secondary';
    loginBtn.href = '#/auth';
    loginBtn.textContent = 'Войти';
    cta.appendChild(loginBtn);
  }

  const startBtn = document.createElement('button');
  startBtn.className = 'btn btn-primary';
  startBtn.textContent = 'Начать аренду';
  startBtn.addEventListener('click', () => {
    if (state.currentUser?.role === 'renter') {
      window.location.hash = '#/catalog';
      return;
    }
    window.location.hash = currentUser ? '#/dashboard-renter' : '#/auth';
  });
  cta.appendChild(startBtn);

  wrapper.appendChild(nav);
  headerEl.innerHTML = '';
  headerEl.appendChild(wrapper);
}

export { renderHeader };
