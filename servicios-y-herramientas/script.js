document.addEventListener('DOMContentLoaded', function () {
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.querySelector('.header-container .nav-links');
  const icon = menuToggle.querySelector('img');

  menuToggle.addEventListener('click', function () {
    navLinks.classList.toggle('open');

    if (navLinks.classList.contains('open')) {
      icon.src = './svg/close_menu.svg';
      icon.style.transform = 'rotate(90deg)';
    } else {
      icon.src = './svg/menu.svg';
      icon.style.transform = 'rotate(0deg)';
    }
  });

  // Segundo header: menú toggle
  const menuToggleRepo = document.getElementById('menu-toggle-repo');
  const navLinksRepo = document.querySelector('.repository-header .nav-links');
  const iconRepo = menuToggleRepo.querySelector('img');

  menuToggleRepo.addEventListener('click', function () {
    navLinksRepo.classList.toggle('open');

    if (navLinksRepo.classList.contains('open')) {
      iconRepo.src = './svg/close_menu_w.svg';
      iconRepo.style.transform = 'rotate(90deg)';
    } else {
      iconRepo.src = './svg/menu_w.svg';
      iconRepo.style.transform = 'rotate(0deg)';
    }
  });
});