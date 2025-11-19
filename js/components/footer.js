function renderFooter() {
  const footer = document.getElementById('site-footer');
  if (!footer) return;
  footer.innerHTML = `
    <div class="footer-inner">
      <div>
        <div class="logo" style="padding:0;">
          <div class="logo-icon">⚙</div>
          <span>RentHub</span>
        </div>
        <p>Платформа аренды строительного и бытового оборудования.</p>
      </div>
      <div class="footer-links">
        <a href="#/catalog">Каталог</a>
        <a href="#/about">О сервисе</a>
        <a href="#/auth">Личный кабинет</a>
        <a href="#/admin" target="_blank" rel="noopener">Админ-панель (демо)</a>
      </div>
    </div>
  `;
}

export { renderFooter };
