function renderAbout() {
  const container = document.createElement('div');
  container.className = 'main-container';
  container.innerHTML = `
    <section class="section">
      <p class="badge badge-info" style="margin-bottom:12px;">О сервисе</p>
      <h2>Как работает RentHub</h2>
      <p>Прототип показывает полный путь аренды: от поиска техники до оплаты и аналитики для арендодателей.</p>
      <div class="timeline" style="margin-top:24px;">
        ${[
          { title: 'Каталог техники', text: 'Единая база оборудования с фильтрами, фото и характеристиками.' },
          { title: 'Прозрачный заказ', text: 'Заявка с расчётом стоимости, статусами и напоминаниями.' },
          { title: 'Личные кабинеты', text: 'Отдельные сценарии для арендатора и арендодателя с аналитикой.' },
          { title: 'Админ-панель', text: 'Сводка ключевых метрик по пользователям и заказам.' }
        ].map((step, index) => `
          <div class="timeline-step">
            <span>${index + 1}</span>
            <div>
              <h3>${step.title}</h3>
              <p>${step.text}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
  return container;
}

export { renderAbout };
