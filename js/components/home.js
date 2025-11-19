const categories = [
  { title: 'Электроинструмент', description: 'Перфораторы, дрели, шлифмашины', icon: '⚡' },
  { title: 'Садовая техника', description: 'Газонокосилки, триммеры, опрыскиватели', icon: '🌿' },
  { title: 'Леса и вышки', description: 'Передвижные и стационарные конструкции', icon: '🏗' },
  { title: 'Генераторы', description: 'Бензиновые и дизельные станции', icon: '🔌' }
];

function setCatalogFocus(category) {
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('catalogCategory', category);
  }
  window.location.hash = '#/catalog';
}

function renderHome() {
  const container = document.createElement('div');
  container.className = 'main-container';
  container.innerHTML = `
    <section class="section hero">
      <div>
        <p class="badge badge-info" style="margin-bottom:12px;">Топ сервис 2025</p>
        <h1>Аренда строительного и бытового оборудования в пару кликов</h1>
        <p>Выбирайте профессиональную технику с прозрачными условиями, бронируйте даты и управляйте арендами в едином личном кабинете.</p>
        <div class="action-row">
          <button class="btn btn-primary" data-action="open-catalog">Перейти в каталог</button>
          <button class="btn btn-secondary" data-action="how-it-works">Как это работает</button>
        </div>
        <div class="trust-row">
          <div class="trust-pill">
            <div class="logo-icon" style="width:32px;height:32px;font-size:14px;">🏗</div>
            <strong>&gt; 1200 единиц оборудования</strong>
          </div>
          <div>100% защищённых сделок и страхование ответственности</div>
        </div>
      </div>
      <div class="highlight-card">
        <p style="text-transform:uppercase;color:var(--color-text-muted);font-size:12px;">Онлайн-панель</p>
        <h3 style="margin-top:8px;">Smart-дэшборд арендатора</h3>
        <div class="highlight-grid">
          <div>
            <p style="color:var(--color-text-muted);margin:0;">Активные аренды</p>
            <h2 style="margin:6px 0 0;">3</h2>
          </div>
          <div>
            <p style="color:var(--color-text-muted);margin:0;">Сэкономлено времени</p>
            <h2 style="margin:6px 0 0;">18 ч</h2>
          </div>
        </div>
        <div style="margin-top:20px;padding:16px;border-radius:18px;background:var(--color-primary-soft);">
          <p style="margin:0 0 4px;color:var(--color-text-muted);">Следующая доставка</p>
          <strong>12 апреля, 09:30 — Леса 5м</strong>
        </div>
      </div>
    </section>

    <section class="section">
      <h2>Почему RentHub</h2>
      <div class="highlight-grid">
        ${[
          { icon: '🔍', title: 'Удобный поиск и бронирование', text: 'Фильтры по категориям, локациям и цене — находите нужное оборудование мгновенно.' },
          { icon: '🛡', title: 'Безопасные платежи и депозиты', text: 'Все операции проходят через защищённый шлюз с резервированием средств.' },
          { icon: '⭐', title: 'Честные рейтинги и отзывы', text: 'Прозрачные оценки арендаторов и арендодателей на основе сделок.' },
          { icon: '🚚', title: 'Поддержка и логистика', text: 'Организация доставки, напоминания о возврате и круглосуточная поддержка.' }
        ].map((card) => `
          <article class="feature-card">
            <div class="feature-icon">${card.icon}</div>
            <h3>${card.title}</h3>
            <p>${card.text}</p>
          </article>
        `).join('')}
      </div>
    </section>

    <section class="section">
      <h2>Как это работает</h2>
      <div class="timeline">
        <div class="timeline-step">
          <span>1</span>
          <div>
            <h3>Найдите оборудование</h3>
            <p>Просматривайте каталог, используйте фильтры и сохраняйте понравившиеся позиции.</p>
          </div>
        </div>
        <div class="timeline-step">
          <span>2</span>
          <div>
            <h3>Забронируйте даты</h3>
            <p>Выберите период, подтвердите заказ и перейдите к безопасной псевдо-оплате.</p>
          </div>
        </div>
        <div class="timeline-step">
          <span>3</span>
          <div>
            <h3>Пользуйтесь и возвращайте</h3>
            <p>Получайте напоминания о доставке и возврате, фиксируйте состояние техники.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <h2>Популярные категории</h2>
      <div class="categories-grid">
        ${categories.map((category) => `
          <article class="category-card" data-category="${category.title}">
            <div class="feature-icon">${category.icon}</div>
            <h3>${category.title}</h3>
            <p>${category.description}</p>
          </article>
        `).join('')}
      </div>
    </section>

    <section class="section">
      <h2>Отзывы арендаторов</h2>
      <div class="highlight-grid">
        ${[
          { name: 'Егор Петров', text: 'Забронировал генератор за 5 минут, статус заказа обновлялся автоматически. Очень удобно!' },
          { name: 'Вера Тимофеева', text: 'Понравилась прозрачная стоимость и напоминания о возврате. Сервис выглядит как готовый продукт.' },
          { name: 'Максим Орлов', text: 'Как арендодатель, быстро добавил технику и увидел первый заказ — круто для MVP.' }
        ].map((review) => `
          <article class="review-card">
            <div style="display:flex;align-items:center;gap:12px;">
              <div class="logo-icon" style="width:44px;height:44px;">😊</div>
              <div>
                <strong>${review.name}</strong>
                <p style="margin:4px 0 0;font-size:14px;">5.0 ★</p>
              </div>
            </div>
            <p style="margin-top:12px;">${review.text}</p>
          </article>
        `).join('')}
      </div>
    </section>
  `;

  container.querySelector('[data-action="open-catalog"]').addEventListener('click', () => setCatalogFocus(''));
  container.querySelector('[data-action="how-it-works"]').addEventListener('click', () => {
    window.location.hash = '#/about';
  });
  container.querySelectorAll('.category-card').forEach((card) => {
    card.addEventListener('click', () => setCatalogFocus(card.dataset.category));
  });

  return container;
}

export { renderHome };
