function markActiveNavigationLinks() {
  const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const navLinks = document.querySelectorAll('header nav a');

  navLinks.forEach((linkElement) => {
    const linkUrl = new URL(linkElement.href);
    const normalizedLinkPath = linkUrl.pathname.replace(/\/+$/, '') || '/';
    const isSameOriginMatch =
      linkUrl.origin === window.location.origin && normalizedLinkPath === currentPath;

    if (isSameOriginMatch) {
      linkElement.setAttribute('aria-current', 'page');
      linkElement.classList.add('text-accent');
    }
  });
}

function syncViewportHeightCssVar() {
  const viewportHeight = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${viewportHeight}px`);
}

document.addEventListener('DOMContentLoaded', () => {
  markActiveNavigationLinks();
  syncViewportHeightCssVar();
});

window.addEventListener('resize', syncViewportHeightCssVar, { passive: true });