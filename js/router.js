// ============================================================
//  LoanFlow — SPA Router
// ============================================================

const PORTALS = ['landing', 'customer', 'officer', 'manager'];

export class Router {
  constructor() {
    this._handlers = {};
    window.addEventListener('hashchange', () => this._dispatch());
  }

  on(route, handler) {
    this._handlers[route] = handler;
    return this;
  }

  navigate(route) {
    window.location.hash = route;
  }

  start() {
    this._dispatch();
  }

  _dispatch() {
    const hash = window.location.hash.replace('#', '') || 'landing';
    const [portal] = hash.split('/');

    // Hide all portals
    PORTALS.forEach(p => {
      const el = document.getElementById(`portal-${p}`);
      if (el) {
        el.classList.remove('active');
        el.style.display = 'none';
      }
    });

    // Show target portal with animation
    const target = document.getElementById(`portal-${portal}`);
    if (target) {
      target.style.display = 'block';
      requestAnimationFrame(() => target.classList.add('active'));
    }

    // Run handler
    const handler = this._handlers[portal];
    if (handler) handler(hash);
  }
}

export const router = new Router();
