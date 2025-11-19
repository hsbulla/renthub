import { state, addEquipment, getOrdersByOwner, updateEquipment } from '../state.js';
import { openModal, showToast, closeModal } from './ui.js';

function createEquipmentRow(item) {
  const row = document.createElement('article');
  row.className = 'equipment-card';
  row.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <h3>${item.name}</h3>
      <span class="badge ${item.status === 'active' ? 'badge-success' : 'badge-warning'}">${item.status === 'active' ? 'Активно' : 'Скрыто'}</span>
    </div>
    <p>${item.location} · ${item.pricePerDay.toLocaleString('ru-RU')} ₽/сут</p>
    <div class="card-actions">
      <button class="btn btn-secondary" data-action="toggle">${item.status === 'active' ? 'Сделать неактивным' : 'Активировать'}</button>
      <button class="btn btn-primary" data-action="view">Открыть</button>
    </div>
  `;
  row.querySelector('[data-action="toggle"]').addEventListener('click', () => {
    const nextStatus = item.status === 'active' ? 'inactive' : 'active';
    updateEquipment(item.id, { status: nextStatus });
    item.status = nextStatus;
    row.querySelector('.badge').textContent = nextStatus === 'active' ? 'Активно' : 'Скрыто';
    row.querySelector('.badge').className = `badge ${nextStatus === 'active' ? 'badge-success' : 'badge-warning'}`;
    row.querySelector('[data-action="toggle"]').textContent = nextStatus === 'active' ? 'Сделать неактивным' : 'Активировать';
    showToast('Статус обновлён', 'info');
  });
  row.querySelector('[data-action="view"]').addEventListener('click', () => {
    window.location.hash = `#/item/${item.id}`;
  });
  return row;
}

function openAddEquipmentDialog() {
  const form = document.createElement('form');
  form.innerHTML = `
    <div class="form-group"><label>Название</label><input name="name" required /></div>
    <div class="form-group"><label>Описание</label><textarea name="description" required></textarea></div>
    <div class="form-group"><label>Категория</label><input name="category" required /></div>
    <div class="form-group"><label>Локация</label><input name="location" required /></div>
    <div class="form-group"><label>Цена/сут</label><input type="number" name="price" min="500" required /></div>
    <div class="form-group"><label>Ссылка на фото</label><input name="image" placeholder="https://" /></div>
  `;
  form.addEventListener('submit', (evt) => {
    evt.preventDefault();
    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      description: formData.get('description'),
      category: formData.get('category'),
      location: formData.get('location'),
      pricePerDay: Number(formData.get('price')),
      image: formData.get('image') || 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=60'
    };
    const result = addEquipment(payload);
    if (!result.success) {
      showToast(result.message, 'error');
      return;
    }
    showToast('Оборудование добавлено', 'success');
    closeModal();
    window.location.hash = '#/catalog';
  });

  openModal({
    title: 'Добавить оборудование',
    content: form,
    actions: [
      { label: 'Сохранить', handler: () => form.requestSubmit() },
      { label: 'Отмена', variant: 'secondary', handler: (close) => close() }
    ]
  });
}

function renderDashboardOwner() {
  const container = document.createElement('div');
  container.className = 'main-container';
  const currentUser = state.currentUser;
  if (!currentUser || currentUser.role !== 'owner') {
    container.innerHTML = '<section class="section"><p>Войдите как арендодатель, чтобы управлять техникой.</p><a class="btn btn-primary" href="#/auth">Перейти к авторизации</a></section>';
    return container;
  }

  const equipment = state.equipment.filter((eq) => eq.ownerId === currentUser.id);
  const orders = getOrdersByOwner(currentUser.id).map((order) => ({
    ...order,
    equipment: state.equipment.find((eq) => eq.id === order.equipmentId)
  }));
  const activeOrders = orders.filter((order) => order.status !== 'completed');
  const revenue = orders.filter((order) => ['paid', 'in_progress', 'completed'].includes(order.status))
    .reduce((sum, order) => sum + order.total, 0);

  container.innerHTML = `
    <section class="section">
      <div class="dashboard-header">
        <div>
          <p class="badge badge-info" style="margin-bottom:12px;">Витрина арендодателя</p>
          <h2>${currentUser.name}, управляйте техникой</h2>
          <p>Добавляйте новые позиции и следите за заказами.</p>
        </div>
        <button class="btn btn-primary" data-action="add">Добавить оборудование</button>
      </div>
      <div class="dashboard-stats">
        <article class="stat-card">
          <p style="margin:0;color:var(--color-text-muted);">Активных позиций</p>
          <h2 style="margin:8px 0 0;">${equipment.filter((eq) => eq.status === 'active').length}</h2>
        </article>
        <article class="stat-card">
          <p style="margin:0;color:var(--color-text-muted);">Активных заказов</p>
          <h2 style="margin:8px 0 0;">${activeOrders.length}</h2>
        </article>
        <article class="stat-card">
          <p style="margin:0;color:var(--color-text-muted);">Выручка (мок)</p>
          <h2 style="margin:8px 0 0;">${revenue.toLocaleString('ru-RU')} ₽</h2>
        </article>
      </div>
      <h3>Ваше оборудование</h3>
      <div class="orders-layout" data-list="equipment"></div>
      <h3 style="margin-top:32px;">Заказы</h3>
      <div class="orders-layout" data-list="orders"></div>
    </section>
  `;

  const equipmentWrap = container.querySelector('[data-list="equipment"]');
  if (!equipment.length) {
    equipmentWrap.innerHTML = '<p style="color:var(--color-text-secondary);">Добавьте первую позицию.</p>';
  } else {
    equipment.forEach((item) => equipmentWrap.appendChild(createEquipmentRow(item)));
  }

  const ordersWrap = container.querySelector('[data-list="orders"]');
  if (!orders.length) {
    ordersWrap.innerHTML = '<p style="color:var(--color-text-secondary);">Заказов пока нет.</p>';
  } else {
    const statusMap = {
      awaiting_payment: 'Ожидает оплаты',
      paid: 'Оплачено',
      in_progress: 'В процессе',
      completed: 'Завершено'
    };
    orders.forEach((order) => {
      const card = document.createElement('article');
      card.className = 'order-card';
      card.innerHTML = `
        <p class="badge badge-info">${statusMap[order.status] || order.status}</p>
        <h3>${order.equipment?.name || ''}</h3>
        <p>${order.startDate} — ${order.endDate}</p>
        <p><strong>${order.total.toLocaleString('ru-RU')} ₽</strong></p>
      `;
      ordersWrap.appendChild(card);
    });
  }

  container.querySelector('[data-action="add"]').addEventListener('click', openAddEquipmentDialog);
  return container;
}

export { renderDashboardOwner };
