// Editorial reveals (global.css › [data-reveal]): text fades in, images unmask. One observer per page.
export function initReveals(root: ParentNode = document) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px' });
  root.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}
