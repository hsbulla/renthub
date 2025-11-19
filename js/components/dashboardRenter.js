import { state, getOrdersByRenter } from '../state.js';
import { openModal, showToast } from './ui.js';

const statusLabels = {
  awaiting_payment: { text: 'Ожидает оплаты', className: 'badge-warning' },
  paid: { text: 'Оплачено', className: 'badge-success' },
  in_progress: { text: 'В процессе', className: 'badge-info' },
  completed: { text: 'Завершено', className: 'badge-success' }
};

function renderOrderCard(order) {
  const badge = statusLabels[order.status] || statusLabels.awaiting_payment;
  const card = document.createElement('article');
  card.className = 'order-card';
  card.innerHTML = `
    <p class="badge ${badge.className}">${badge.text}</p>
    <h3>${order.equipment?.name || ''}</h3>
    <p>${order.startDate} — ${order.endDate}</p>
    <p><strong>${order.total.toLocaleString('ru-RU')} ₽</strong></p>
    <div class="card-actions">
      ${order.status === 'awaiting_payment' ? '<button class="btn btn-primary" data-action="pay">Перейти к оплате</button>' : ''}
      <button class="btn btn-secondary" data-action="details">Подробности</button>
    </div>
  `;
  const payBtn = card.querySelector('[data-action="pay"]');
  if (payBtn) {
    payBtn.addEventListener('click', () => {
      window.location.hash = `#/checkout/${order.id}`;
    });
  }
  card.querySelector('[data-action="details"]').addEventListener('click', () => {
    openModal({
      title: order.equipment?.name || 'Заказ',
      content: `
        <p><strong>Статус:</strong> ${badge.text}</p>
        <p><strong>Даты:</strong> ${order.startDate} – ${order.endDate}</p>
        <p><strong>Сумма:</strong> ${order.total.toLocaleString('ru-RU')} ₽</p>
      `,
      actions: [
        { label: 'Закрыть', variant: 'secondary', handler: (close) => close() }
      ]
    });
  });
  return card;
}

function renderDashboardRenter() {
  const container = document.createElement('div');
  container.className = 'main-container';
  const currentUser = state.currentUser;
  if (!currentUser || currentUser.role !== 'renter') {
    container.innerHTML = '<section class="section"><p>Войдите как арендатор, чтобы увидеть личный кабинет.</p><a class="btn btn-primary" href="#/auth">Перейти к авторизации</a></section>';
    return container;
  }

  const orders = getOrdersByRenter(currentUser.id).map((order) => ({
    ...order,
    equipment: state.equipment.find((eq) => eq.id === order.equipmentId)
  }));
  const active = orders.filter((order) => order.status !== 'completed');
  const archive = orders.filter((order) => order.status === 'completed');

  container.innerHTML = `
    <section class="section">
      <div class="dashboard-header">
        <div>
          <p class="badge badge-info" style="margin-bottom:12px;">Личный кабинет</p>
          <h2>Ваши аренды, ${currentUser.name.split(' ')[0]}</h2>
          <p>Следите за статусами и управляем бронированием.</p>
        </div>
        <a class="btn btn-secondary" href="#/catalog">Новая бронь</a>
      </div>
      <h3>Активные аренды</h3>
      <div class="orders-layout" data-list="active"></div>
      <h3 style="margin-top:32px;">Архив</h3>
      <div class="orders-layout" data-list="archive"></div>
    </section>
  `;

  const activeContainer = container.querySelector('[data-list="active"]');
  const archiveContainer = container.querySelector('[data-list="archive"]');

  if (!active.length) {
    activeContainer.innerHTML = '<p style="color:var(--color-text-secondary);">Нет активных заказов.</p>';
  } else {
    active.forEach((order) => activeContainer.appendChild(renderOrderCard(order)));
  }
  if (!archive.length) {
    archiveContainer.innerHTML = '<p style="color:var(--color-text-secondary);">Архив пуст.</p>';
  } else {
    archive.forEach((order) => archiveContainer.appendChild(renderOrderCard(order)));
  }

  if (!orders.length) {
    showToast('Создайте первую бронь через каталог', 'info');
  }

  return container;
}

export { renderDashboardRenter };
