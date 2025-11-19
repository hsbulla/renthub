import { state } from '../state.js';

function createEquipmentCard(equipment) {
  const card = document.createElement('article');
  card.className = 'equipment-card';
  card.innerHTML = `
    <img src="${equipment.image}" alt="${equipment.name}" loading="lazy" />
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
      <p class="badge badge-info" style="margin:0;">${equipment.category}</p>
      ${equipment.labels?.map((label) => `<span class="badge badge-top">${label}</span>`).join('') || ''}
    </div>
    <h3>${equipment.name}</h3>
    <p>${equipment.description}</p>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
      <strong>${equipment.pricePerDay.toLocaleString('ru-RU')} ₽/сут</strong>
      <span style="color:var(--color-text-muted);">${equipment.rating} ★ (${equipment.reviews})</span>
    </div>
    <div class="card-actions">
      <button class="btn btn-secondary" data-action="details">Подробнее</button>
      <button class="btn btn-primary" data-action="book">Забронировать</button>
    </div>
  `;
  card.querySelector('[data-action="details"]').addEventListener('click', () => {
    window.location.hash = `#/item/${equipment.id}`;
  });
  card.querySelector('[data-action="book"]').addEventListener('click', () => {
    window.location.hash = `#/item/${equipment.id}`;
  });
  return card;
}

function renderCatalog({ query }) {
  const container = document.createElement('div');
  container.className = 'main-container';
  const storedCategory = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('catalogCategory') : '';
  if (storedCategory) {
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('catalogCategory');
  }

  const filters = {
    search: '',
    category: query?.get('category') || storedCategory || '',
    location: '',
    priceMin: '',
    priceMax: ''
  };

  const uniqueCategories = [...new Set(state.equipment.map((eq) => eq.category))];
  const uniqueLocations = [...new Set(state.equipment.map((eq) => eq.location))];

  container.innerHTML = `
    <section class="section">
      <div class="dashboard-header">
        <div>
          <p class="badge badge-info" style="margin:0 0 12px;">Каталог</p>
          <h2>Найдите оборудование под задачу</h2>
          <p>Фильтры по категориям, цене, расположению и ключевым словам.</p>
        </div>
      </div>
      <div class="catalog-controls">
        <input type="search" placeholder="Поиск по названию или описанию" data-filter="search" />
        <select data-filter="category">
          <option value="">Категория</option>
          ${uniqueCategories.map((category) => `<option value="${category}">${category}</option>`).join('')}
        </select>
        <div class="price-range">
          <input type="number" placeholder="Цена от" data-filter="priceMin" />
          <input type="number" placeholder="Цена до" data-filter="priceMax" />
        </div>
        <select data-filter="location">
          <option value="">Локация</option>
          ${uniqueLocations.map((location) => `<option value="${location}">${location}</option>`).join('')}
        </select>
        <button class="btn btn-secondary" data-action="reset">Сбросить</button>
      </div>
      <div class="catalog-grid" id="catalog-grid"></div>
    </section>
  `;

  const grid = container.querySelector('#catalog-grid');
  const inputs = container.querySelectorAll('[data-filter]');

  function applyFilters() {
    const items = state.equipment.filter((eq) => {
      if (filters.category && eq.category !== filters.category) return false;
      if (filters.location && eq.location !== filters.location) return false;
      if (filters.priceMin && eq.pricePerDay < Number(filters.priceMin)) return false;
      if (filters.priceMax && eq.pricePerDay > Number(filters.priceMax)) return false;
      if (filters.search) {
        const text = `${eq.name} ${eq.description}`.toLowerCase();
        if (!text.includes(filters.search.toLowerCase())) return false;
      }
      return true;
    });
    grid.innerHTML = '';
    if (!items.length) {
      grid.innerHTML = '<p style="color:var(--color-text-secondary);">Ничего не найдено. Попробуйте изменить фильтры.</p>';
      return;
    }
    items.forEach((eq) => grid.appendChild(createEquipmentCard(eq)));
  }

  inputs.forEach((input) => {
    const key = input.dataset.filter;
    if (filters[key]) {
      input.value = filters[key];
    }
    input.addEventListener('input', (evt) => {
      filters[key] = evt.target.value;
      applyFilters();
    });
  });

  container.querySelector('[data-action="reset"]').addEventListener('click', () => {
    Object.keys(filters).forEach((key) => {
      filters[key] = '';
    });
    inputs.forEach((input) => {
      input.value = '';
    });
    applyFilters();
  });

  applyFilters();
  return container;
}

export { renderCatalog };
