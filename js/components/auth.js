import { register, login } from '../state.js';
import { showToast } from './ui.js';

function renderAuth() {
  const container = document.createElement('div');
  container.className = 'main-container';
  container.innerHTML = `
    <section class="section">
      <div class="dashboard-header" style="margin-bottom:32px;">
        <div>
          <p class="badge badge-info" style="margin-bottom:12px;">Личный кабинет</p>
          <h2>Войти или зарегистрироваться</h2>
          <p>Используйте демо-аккаунты: renter@renthub.dev / owner@renthub.dev (пароль demo123).</p>
        </div>
      </div>
      <div class="tabs" role="tablist">
        <button class="active" data-tab="login" type="button">Войти</button>
        <button data-tab="register" type="button">Зарегистрироваться</button>
      </div>
      <div class="auth-panel" style="margin-top:24px;">
        <form class="auth-card" data-form="login">
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" required placeholder="you@example.com" />
          </div>
          <div class="form-group">
            <label>Пароль</label>
            <input type="password" name="password" required placeholder="••••••" />
          </div>
          <button class="btn btn-primary" type="submit">Войти</button>
        </form>
        <form class="auth-card" data-form="register" hidden>
          <div class="form-group">
            <label>Имя</label>
            <input type="text" name="name" required />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" required />
          </div>
          <div class="form-group">
            <label>Роль</label>
            <div class="switch-field">
              <label><input type="radio" name="role" value="renter" checked /><span>Арендатор</span></label>
              <label><input type="radio" name="role" value="owner" /><span>Арендодатель</span></label>
            </div>
          </div>
          <div class="form-group">
            <label>Пароль</label>
            <input type="password" name="password" required minlength="4" />
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:14px;">
            <input type="checkbox" name="terms" required />
            <span>Я принимаю условия оферты</span>
          </label>
          <button class="btn btn-primary" type="submit" style="margin-top:12px;">Создать аккаунт</button>
        </form>
      </div>
    </section>
  `;

  const tabs = container.querySelectorAll('.tabs button');
  const loginForm = container.querySelector('[data-form="login"]');
  const registerForm = container.querySelector('[data-form="register"]');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((btn) => btn.classList.remove('active'));
      tab.classList.add('active');
      const isLogin = tab.dataset.tab === 'login';
      loginForm.hidden = !isLogin;
      registerForm.hidden = isLogin;
    });
  });

  loginForm.addEventListener('submit', (evt) => {
    evt.preventDefault();
    const formData = new FormData(loginForm);
    const email = formData.get('email');
    const password = formData.get('password');
    const result = login(email, password);
    if (!result.success) {
      showToast(result.message, 'error');
      return;
    }
    showToast('Вход выполнен', 'success');
    if (result.user.role === 'owner') {
      window.location.hash = '#/dashboard-owner';
    } else {
      window.location.hash = '#/dashboard-renter';
    }
  });

  registerForm.addEventListener('submit', (evt) => {
    evt.preventDefault();
    const formData = new FormData(registerForm);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      role: formData.get('role')
    };
    if (!payload.email.includes('@')) {
      showToast('Введите корректный email', 'error');
      return;
    }
    const result = register(payload);
    if (!result.success) {
      showToast(result.message, 'error');
      return;
    }
    showToast('Регистрация успешна', 'success');
    window.location.hash = payload.role === 'owner' ? '#/dashboard-owner' : '#/dashboard-renter';
  });

  return container;
}

export { renderAuth };
