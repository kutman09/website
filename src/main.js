import './style.css';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lenis = reducedMotion ? null : new Lenis({ duration: 1.1, smoothWheel: true, syncTouch: false });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href');
    const target = href === '#' ? document.body : document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(target, { offset: href === '#' ? 0 : -35, duration: 1.3 });
    else target.scrollIntoView({ behavior: 'instant' });
    history.replaceState(null, '', href === '#' ? location.pathname : href);
  });
});

const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  mobileMenu.classList.remove('is-open');
  mobileMenu.inert = true;
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  mobileMenu.classList.toggle('is-open', open);
  mobileMenu.inert = !open;
});
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
document.addEventListener('click', (event) => { if (!event.target.closest('.site-header')) closeMenu(); });
matchMedia('(min-width: 761px)').addEventListener('change', (event) => { if (event.matches) closeMenu(); });

if (!reducedMotion) {
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.hero-intro', { y: 14, opacity: 0, duration: .7 }, .1)
    .from('.hero h1 .line>span', { yPercent: 112, rotation: 2, duration: 1.1, stagger: .13 }, .15)
    .from('.hero-description, .hero-actions', { y: 18, opacity: 0, duration: .8, stagger: .12 }, .75)
    .from('.hero-art', { opacity: 0, scale: .94, duration: 1.4 }, .3)
    .from('.hero-footer', { y: 10, opacity: 0, duration: .8 }, 1);
  document.querySelectorAll('.reveal').forEach((element) => {
    gsap.from(element, { y: 35, opacity: 0, duration: .85, ease: 'power2.out',
      scrollTrigger: { trigger: element, start: 'top 93%', once: true } });
  });
}
const progress = document.querySelector('.scroll-progress');
function updateProgress() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${distance > 0 ? scrollY / distance : 0})`;
}
addEventListener('scroll', updateProgress, { passive: true });
addEventListener('resize', updateProgress, { passive: true });
document.fonts.ready.then(() => ScrollTrigger.refresh());
document.querySelectorAll('img').forEach((image) => image.addEventListener('load', () => ScrollTrigger.refresh(), { once: true }));

const projects = {
  aura: { title: 'Aura', category: 'UI/UX · DIGITAL PRODUCT',
    description: 'Aura — вымышленный финансовый сервис для фрилансеров и небольших творческих команд. В концепте я объединила баланс, доходы и расходы в одном спокойном интерфейсе: зелёные акценты показывают рост, а график помогает увидеть общую картину. Продумала структуру дашборда, состояния карточек и визуальную систему. Все суммы демонстрационные; это дизайн-концепт без реальных платежей.',
    tags: ['Финтех для фрилансеров', 'Дашборд', 'Визуализация данных', 'UI/UX'] },
  mori: { title: 'Mori', category: 'ART DIRECTION · WEB DESIGN',
    description: 'Mori — вымышленная студия архитектуры и интерьеров, вдохновлённая светом, природой и тишиной. Я придумала визуальное направление её сайта: журнальная типографика, просторная сетка и крупные фотографии вместо лишних украшений. Главная идея — дать посетителю почувствовать пространство ещё до знакомства с проектом. Авторский концепт бренда и его цифровой витрины.',
    tags: ['Архитектура и интерьеры', 'Арт-дирекшн', 'Веб-дизайн', 'Типографика'] },
  echo: { title: 'Echo', category: 'CREATIVE DEVELOPMENT · MOTION',
    description: 'Echo — вымышленная платформа для независимых музыкантов и слушателей, которые любят открывать новое. Для её промостраницы я придумала характерную композицию: винил, объёмные звуковые волны и контраст лавандового с лаймовым. Движение передаёт энергию музыки, а выразительная типографика связывает всё в единую айдентику. Это авторский концепт, не действующий стриминговый сервис.',
    tags: ['Музыкальная платформа', 'Визуальная айдентика', 'CSS 3D', 'Motion-дизайн'] },
};
const dialog = document.querySelector('#project-dialog');
let lastProjectTrigger;
document.querySelectorAll('[data-project]').forEach((card) => {
  card.addEventListener('click', () => {
    const project = projects[card.dataset.project];
    lastProjectTrigger = card;
    document.querySelector('#dialog-title').textContent = project.title;
    document.querySelector('#dialog-category').textContent = project.category;
    document.querySelector('#dialog-description').textContent = project.description;
    document.querySelector('#dialog-tags').replaceChildren(...project.tags.map((label) => {
      const tag = document.createElement('span'); tag.textContent = label; return tag;
    }));
    const art = card.querySelector('.project-art').cloneNode(true);
    const gradient = art.querySelector('#chartFill');
    if (gradient) {
      gradient.id = 'dialogChartFill';
      art.querySelector('[fill="url(#chartFill)"]').setAttribute('fill', 'url(#dialogChartFill)');
    }
    document.querySelector('#dialog-visual').replaceChildren(art);
    lenis?.stop(); dialog.showModal(); dialog.scrollTop = 0;
  });
});
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => { lenis?.start(); lastProjectTrigger?.focus({ preventScroll: true }); });
let toastTimer;
function toast(message) {
  const element = document.querySelector('#toast');
  element.textContent = message; element.classList.add('visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => element.classList.remove('visible'), 2800);
}
document.querySelector('#copy-email').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('bazarbaevaaziza@gmail.com'); toast('Почта скопирована. Теперь можно сказать привет!'); }
  catch { toast('Моя почта: bazarbaevaaziza@gmail.com'); }
});
document.querySelector('#year').textContent = new Date().getFullYear();
import('./scene.js').then(({ initScene }) => initScene(reducedMotion)).catch(() => {
  document.querySelector('#scene').innerHTML = '<div class="scene-fallback" aria-hidden="true">✳</div>';
  document.querySelector('#change-form').hidden = true;
});
