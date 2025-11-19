import { getAggregatedStats, state, loginAdmin, logoutAdmin } from '../state.js';
import { showToast } from './ui.js';

function renderAdmin() {
  const container = document.createElement('div');
  container.className = 'main-container';

  if (!state.adminSession) {
    container.innerHTML = `
      <section class="section admin-guard">
        <div>
          <p class="badge badge-info" style="margin-bottom:12px;">Доступ ограничен</p>
          <h2>Вход для администраторов</h2>
          <p>Используйте отдельные учётные данные админустратора, чтобы открыть метрики платформы.</p>
        </div>
        <form data-form="admin-login">
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" required placeholder="admin@renthub.dev" />
          </div>
          <div class="form-group">
            <label>Пароль</label>
            <input type="password" name="password" required placeholder="••••••" />
          </div>
          <button class="btn btn-primary" type="submit">Войти</button>
          <p data-error style="display:none;color:var(--color-error);margin:0;"></p>
        </form>
      </section>
    `;

    const form = container.querySelector('[data-form="admin-login"]');
    const errorEl = form.querySelector('[data-error]');
    form.addEventListener('submit', (evt) => {
      evt.preventDefault();
      const formData = new FormData(form);
      const result = loginAdmin(formData.get('email'), formData.get('password'));
      if (!result.success) {
        errorEl.textContent = result.message;
        errorEl.style.display = 'block';
        return;
      }
      showToast('Администратор авторизован', 'success');
    });
    return container;
  }

  const stats = getAggregatedStats();
  const statusLabels = {
    awaiting_payment: 'Ожидает оплаты',
    paid: 'Оплачено',
    in_progress: 'В процессе',
    completed: 'Завершено'
  };
  const ordersByStatus = Object.keys(statusLabels).reduce((acc, key) => {
    acc[key] = state.orders.filter((o) => o.status === key).length;
    return acc;
  }, {});

  const maxValue = Math.max(...Object.values(ordersByStatus), 1);

  container.innerHTML = `
    <section class="section">
      <div class="dashboard-header">
        <div>
          <p class="badge badge-info" style="margin-bottom:12px;">Админ-панель</p>
          <h2>Агрегированные метрики</h2>
          <p>Просмотр доступен только авторизованным администраторам.</p>
        </div>
        <button class="btn btn-secondary" data-action="admin-logout">Выйти</button>
      </div>
      <div class="dashboard-stats">
        <article class="stat-card">
          <p style="margin:0;color:var(--color-text-muted);">Пользователи</p>
          <h2 style="margin:8px 0 0;">${stats.totalUsers}</h2>
          <p style="margin:8px 0 0;">Арендаторы: ${stats.renters} · Арендодатели: ${stats.owners}</p>
        </article>
        <article class="stat-card">
          <p style="margin:0;color:var(--color-text-muted);">Заказы</p>
          <h2 style="margin:8px 0 0;">${stats.totalOrders}</h2>
          <p style="margin:8px 0 0;">Активных: ${stats.activeOrders} · Завершённых: ${stats.completedOrders}</p>
        </article>
        <article class="stat-card">
          <p style="margin:0;color:var(--color-text-muted);">Оборот</p>
          <h2 style="margin:8px 0 0;">${stats.revenue.toLocaleString('ru-RU')} ₽</h2>
        </article>
      </div>
      <h3>Заказы по статусам</h3>
      <div style="display:flex;gap:16px;align-items:flex-end;">
        ${Object.entries(ordersByStatus).map(([status, value]) => `
          <div style="text-align:center;flex:1;">
            <div style="height:${(value / maxValue) * 120 || 8}px;background:var(--color-primary);border-radius:12px 12px 4px 4px;"></div>
            <p style="margin:6px 0 0;color:var(--color-text-secondary);font-size:14px;">${statusLabels[status]}</p>
            <strong>${value}</strong>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  container.querySelector('[data-action="admin-logout"]').addEventListener('click', () => {
    logoutAdmin();
    showToast('Сессия администратора завершена', 'info');
  });

  return container;
}

export { renderAdmin };
