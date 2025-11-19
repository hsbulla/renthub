import { state, getEquipmentById, createOrder } from '../state.js';
import { openModal, showToast } from './ui.js';

function renderItemPage({ id }) {
  const equipment = getEquipmentById(id);
  const container = document.createElement('div');
  container.className = 'main-container';

  if (!equipment) {
    container.innerHTML = '<section class="section"><h2>Оборудование не найдено</h2><p>Вернитесь в <a href="#/catalog">каталог</a>.</p></section>';
    return container;
  }

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().split('T')[0];

  container.innerHTML = `
    <section class="section">
      <div class="item-hero">
        <div class="item-gallery">
          <img src="${equipment.image}" alt="${equipment.name}" />
        </div>
        <div class="item-info">
          <p class="badge badge-info" style="display:inline-flex;">${equipment.category}</p>
          <h2>${equipment.name}</h2>
          <p>${equipment.description}</p>
          <div style="display:flex;gap:16px;flex-wrap:wrap;margin:16px 0;">
            <span>📍 ${equipment.location}</span>
            <span>⭐ ${equipment.rating} (${equipment.reviews})</span>
          </div>
          <div style="padding:18px;border-radius:var(--radius-md);background:var(--color-primary-soft);">
            <h3 style="margin:0;">${equipment.pricePerDay.toLocaleString('ru-RU')} ₽/сут</h3>
            <p style="margin:8px 0 0;color:var(--color-text-secondary);">Выберите даты, чтобы увидеть итоговую сумму.</p>
          </div>
        </div>
      </div>
      <div class="item-details">
        <section>
          <h3>Характеристики</h3>
          <div class="spec-list">
            ${Object.entries(equipment.specs || {}).map(([key, value]) => `<div><strong>${key}</strong><p style="margin:6px 0 0;">${value}</p></div>`).join('')}
          </div>
        </section>
        <section>
          <h3>Бронирование</h3>
          <form class="booking-form">
            <div class="form-group">
              <label for="start-date">Дата начала</label>
              <input type="date" id="start-date" name="start" value="${today}" min="${today}" required />
            </div>
            <div class="form-group">
              <label for="end-date">Дата окончания</label>
              <input type="date" id="end-date" name="end" value="${tomorrow}" min="${today}" required />
            </div>
            <div class="form-group">
              <label>Итого</label>
              <div class="summary" style="font-size:20px;font-weight:600;">–</div>
            </div>
            <button class="btn btn-primary" type="submit">Забронировать</button>
          </form>
        </section>
        <section>
          <h3>Отзывы</h3>
          <div class="highlight-grid">
            ${[
              { author: 'Антон С.', text: 'Быстро получил подтверждение брони и понятные напоминания по доставке.' },
              { author: 'Людмила К.', text: 'Карточка показывает реальные фото и точные характеристики, как в продуктиве.' }
            ].map((review) => `<article class="review-card"><strong>${review.author}</strong><p style="margin-top:8px;">${review.text}</p></article>`).join('')}
          </div>
        </section>
      </div>
    </section>
  `;

  const form = container.querySelector('.booking-form');
  const summary = form.querySelector('.summary');
  const startInput = form.querySelector('#start-date');
  const endInput = form.querySelector('#end-date');

  function updateSummary() {
    const start = new Date(startInput.value);
    const end = new Date(endInput.value);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
      summary.textContent = 'Выберите корректные даты';
      return;
    }
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
    const total = days * equipment.pricePerDay;
    summary.textContent = `${days} дней · ${total.toLocaleString('ru-RU')} ₽`;
  }

  startInput.addEventListener('change', () => {
    endInput.min = startInput.value;
    updateSummary();
  });
  endInput.addEventListener('change', updateSummary);
  updateSummary();

  form.addEventListener('submit', (evt) => {
    evt.preventDefault();
    if (!state.currentUser) {
      openModal({
        title: 'Требуется вход',
        content: '<p>Чтобы забронировать оборудование, войдите или зарегистрируйтесь как арендатор.</p>',
        actions: [
          {
            label: 'Перейти к авторизации',
            handler: () => {
              window.location.hash = '#/auth';
            }
          }
        ]
      });
      return;
    }
    if (state.currentUser.role !== 'renter') {
      openModal({
        title: 'Доступно только арендаторам',
        content: '<p>Вы вошли как арендодатель. Используйте демо-аккаунт арендатора или зарегистрируйтесь.</p>',
        actions: [
          { label: 'Понятно', variant: 'secondary', handler: (close) => close() }
        ]
      });
      return;
    }
    const result = createOrder({
      equipmentId: equipment.id,
      startDate: startInput.value,
      endDate: endInput.value
    });
    if (!result.success) {
      showToast(result.message || 'Не удалось создать заказ', 'error');
      return;
    }
    showToast('Бронирование создано, перейдите к оплате', 'success');
    window.location.hash = `#/checkout/${result.order.id}`;
  });

  return container;
}

export { renderItemPage };
