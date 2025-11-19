import { state, updateOrderStatus } from '../state.js';
import { showToast } from './ui.js';

function renderCheckout({ id }) {
  const container = document.createElement('div');
  container.className = 'main-container';
  const order = state.orders.find((o) => o.id === id);
  const equipment = order ? state.equipment.find((eq) => eq.id === order.equipmentId) : null;

  if (!order || !equipment || !state.currentUser || state.currentUser.id !== order.renterId) {
    container.innerHTML = '<section class="section"><p>Заказ не найден или недоступен.</p></section>';
    return container;
  }

  container.innerHTML = `
    <section class="section">
      <p class="badge badge-info" style="margin-bottom:12px;">Оплата заказа</p>
      <h2>Подтвердите бронь</h2>
      <div class="checkout-summary">
        <div>
          <p style="margin:0;color:var(--color-text-muted);">Оборудование</p>
          <strong>${equipment.name}</strong>
        </div>
        <div>
          <p style="margin:0;color:var(--color-text-muted);">Даты аренды</p>
          <strong>${order.startDate} — ${order.endDate}</strong>
        </div>
        <div>
          <p style="margin:0;color:var(--color-text-muted);">Сумма</p>
          <strong>${order.total.toLocaleString('ru-RU')} ₽</strong>
        </div>
        <div>
          <p style="margin:0;color:var(--color-text-muted);">Депозит (мок)</p>
          <strong>${Math.round(order.total * 0.2).toLocaleString('ru-RU')} ₽</strong>
        </div>
      </div>
      <form class="payment-form">
        <div class="payment-options">
          <label class="payment-option">
            <span>Банковская карта</span>
            <input type="radio" name="method" value="card" checked />
          </label>
          <label class="payment-option">
            <span>СБП</span>
            <input type="radio" name="method" value="sbp" />
          </label>
          <label class="payment-option disabled">
            <span>Электронный кошелёк (скоро)</span>
            <input type="radio" disabled />
          </label>
        </div>
        <button class="btn btn-primary" type="submit" data-loading="false">Оплатить</button>
      </form>
    </section>
  `;

  const form = container.querySelector('.payment-form');
  const payButton = form.querySelector('button');

  form.addEventListener('submit', (evt) => {
    evt.preventDefault();
    payButton.disabled = true;
    payButton.innerHTML = '<div class="loader"></div> Обработка...';
    setTimeout(() => {
      updateOrderStatus(order.id, 'paid');
      showToast('Оплата успешна', 'success');
      window.location.hash = '#/dashboard-renter';
    }, 1200);
  });

  return container;
}

export { renderCheckout };
