// ============================================================
//  LoanFlow — Utility Helpers
// ============================================================

/**
 * Format a number as Indian Rupee currency string
 * e.g. 1500000 → ₹15,00,000
 */
export function formatINR(amount) {
  if (amount === null || amount === undefined) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a date string to readable format
 * e.g. "2024-03-15" → "15 Mar 2024"
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Calculate days between two date strings
 */
export function daysBetween(start, end) {
  const s = new Date(start);
  const e = end ? new Date(end) : new Date();
  const diff = Math.abs(e - s);
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Return CSS class based on credit score range
 */
export function creditScoreClass(score) {
  if (score >= 750) return 'excellent';
  if (score >= 700) return 'good';
  if (score >= 650) return 'fair';
  if (score >= 600) return 'poor';
  return 'very-poor';
}

/**
 * Return human label for credit score
 */
export function creditScoreLabel(score) {
  if (score >= 750) return 'Excellent';
  if (score >= 700) return 'Good';
  if (score >= 650) return 'Fair';
  if (score >= 600) return 'Poor';
  return 'Very Poor';
}

/**
 * Return status badge color class
 */
export function statusClass(status) {
  const map = {
    pending:      'badge-warning',
    'under-review': 'badge-info',
    approved:     'badge-success',
    rejected:     'badge-danger',
    disbursed:    'badge-primary',
    escalated:    'badge-accent',
  };
  return map[status] || 'badge-default';
}

/**
 * Return human-readable status label
 */
export function statusLabel(status) {
  const map = {
    pending:        'Pending',
    'under-review': 'Under Review',
    approved:       'Approved',
    rejected:       'Rejected',
    disbursed:      'Disbursed',
    escalated:      'Escalated',
  };
  return map[status] || status;
}

/**
 * Calculate EMI using standard formula
 * P × r × (1+r)^n / ((1+r)^n - 1)
 * @param {number} principal - loan amount in ₹
 * @param {number} ratePercent - annual interest rate %
 * @param {number} tenureMonths - tenure in months
 * @returns {number} monthly EMI
 */
export function calculateEMI(principal, ratePercent, tenureMonths) {
  const r = ratePercent / 12 / 100;
  if (r === 0) return principal / tenureMonths;
  const emi = (principal * r * Math.pow(1 + r, tenureMonths)) /
              (Math.pow(1 + r, tenureMonths) - 1);
  return Math.round(emi);
}

/**
 * Generate full amortization schedule
 * @returns {Array<{month, emi, principal, interest, balance}>}
 */
export function amortizationSchedule(principal, ratePercent, tenureMonths) {
  const emi = calculateEMI(principal, ratePercent, tenureMonths);
  const r = ratePercent / 12 / 100;
  const schedule = [];
  let balance = principal;
  for (let m = 1; m <= tenureMonths; m++) {
    const interest = Math.round(balance * r);
    const principalPart = emi - interest;
    balance = Math.max(0, balance - principalPart);
    schedule.push({ month: m, emi, principal: principalPart, interest, balance });
  }
  return schedule;
}

/**
 * Truncate a string to maxLen characters with ellipsis
 */
export function truncate(str, maxLen = 30) {
  if (!str) return '';
  return str.length > maxLen ? str.slice(0, maxLen) + '…' : str;
}

/**
 * Generate a random ID string
 */
export function uid() {
  return Math.random().toString(36).slice(2, 9).toUpperCase();
}

/**
 * Animate a counter from 0 to target
 */
export function animateCounter(el, target, duration = 1200, prefix = '', suffix = '') {
  const start = performance.now();
  const isFloat = String(target).includes('.');
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = isFloat
      ? (eased * target).toFixed(1)
      : Math.round(eased * target);
    el.textContent = prefix + current + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/**
 * Debounce a function call
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
