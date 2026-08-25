// ============================================================
//  LoanFlow — Branch Manager Analytics Logic
// ============================================================
import {
  BRANCH_KPI, MONTHLY_DISBURSEMENT, APPROVAL_TREND,
  NPA_ALERTS, TAT_DATA, AppState
} from './data.js';
import { formatINR, formatDate, animateCounter } from './utils.js';

let disbursementChart = null;
let trendChart = null;

export function initManager() {
  renderKPIs();
  renderNPAAlerts();
  renderTATHeatmap();
  renderLoanDistribution();
  // Charts need a slight delay for DOM to be ready
  setTimeout(() => {
    renderDisbursementChart();
    renderTrendChart();
  }, 100);
}

// ─── KPI Cards ────────────────────────────────────────────────
function renderKPIs() {
  const kpis = [
    { id: 'kpi-disbursed',   value: BRANCH_KPI.totalDisbursed,    prefix: '₹', suffix: '',  format: 'crore', icon: 'fas fa-rupee-sign', color: 'blue',    label: 'Total Disbursed',     change: '+12.4%', dir: 'up' },
    { id: 'kpi-apps',        value: BRANCH_KPI.totalApplications, prefix: '',  suffix: '',  format: 'int',   icon: 'fas fa-file-alt',   color: 'violet',  label: 'Total Applications',  change: '+8.2%',  dir: 'up' },
    { id: 'kpi-approval',    value: BRANCH_KPI.approvalRate,       prefix: '',  suffix: '%', format: 'float', icon: 'fas fa-check-circle', color: 'emerald', label: 'Approval Rate',      change: '+1.8%',  dir: 'up' },
    { id: 'kpi-tat',         value: BRANCH_KPI.avgTAT,             prefix: '',  suffix: 'd', format: 'float', icon: 'fas fa-clock',       color: 'amber',   label: 'Avg. TAT (days)',     change: '-0.3d',  dir: 'up' },
    { id: 'kpi-npa',         value: BRANCH_KPI.npaPercent,         prefix: '',  suffix: '%', format: 'float', icon: 'fas fa-exclamation-triangle', color: 'rose', label: 'NPA Ratio', change: '+0.2%',  dir: 'down' },
    { id: 'kpi-monthly',     value: BRANCH_KPI.disbursedThisMonth, prefix: '₹', suffix: '',  format: 'crore', icon: 'fas fa-calendar-check', color: 'blue', label: 'Disbursed This Month', change: '+18.5%', dir: 'up' },
    { id: 'kpi-queue',       value: BRANCH_KPI.pendingQueue,       prefix: '',  suffix: '',  format: 'int',   icon: 'fas fa-hourglass-half', color: 'amber', label: 'Pending Queue',      change: '-3',     dir: 'up' },
    { id: 'kpi-cibil',       value: BRANCH_KPI.avgCibil,           prefix: '',  suffix: '',  format: 'int',   icon: 'fas fa-chart-bar',   color: 'emerald', label: 'Avg. CIBIL Score',   change: '+5',     dir: 'up' },
  ];

  kpis.forEach(kpi => {
    const el = document.getElementById(kpi.id);
    if (!el) return;
    let displayVal;
    if (kpi.format === 'crore') {
      displayVal = '₹' + (kpi.value / 10000000).toFixed(1) + 'Cr';
      el.textContent = displayVal;
    } else if (kpi.format === 'float') {
      el.textContent = kpi.value.toFixed(1) + kpi.suffix;
    } else {
      animateCounter(el, kpi.value, 1200, kpi.prefix, kpi.suffix);
    }
  });
}

// ─── Disbursement Chart ────────────────────────────────────────
function renderDisbursementChart() {
  const ctx = document.getElementById('disbursement-chart');
  if (!ctx || !window.Chart) return;
  if (disbursementChart) disbursementChart.destroy();

  disbursementChart = new window.Chart(ctx, {
    type: 'bar',
    data: {
      labels: MONTHLY_DISBURSEMENT.map(m => m.month),
      datasets: [{
        label: 'Disbursement (₹)',
        data: MONTHLY_DISBURSEMENT.map(m => m.amount),
        backgroundColor: MONTHLY_DISBURSEMENT.map((_, i) =>
          i === MONTHLY_DISBURSEMENT.length - 1
            ? 'rgba(79,142,247,0.9)'
            : 'rgba(79,142,247,0.4)'
        ),
        borderColor: 'rgba(79,142,247,1)',
        borderWidth: 0,
        borderRadius: 6,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(11,15,36,0.95)',
          borderColor: 'rgba(79,142,247,0.3)',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: ctx => '  ' + formatINR(ctx.raw),
            afterLabel: ctx => '  Loans: ' + MONTHLY_DISBURSEMENT[ctx.dataIndex].count,
          }
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#4a5a7a', font: { size: 11 } } },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: '#4a5a7a',
            font: { size: 11 },
            callback: v => '₹' + (v/1000000).toFixed(0) + 'L'
          }
        }
      }
    }
  });
}

// ─── Approval/Rejection Trend Chart ───────────────────────────
function renderTrendChart() {
  const ctx = document.getElementById('trend-chart');
  if (!ctx || !window.Chart) return;
  if (trendChart) trendChart.destroy();

  trendChart = new window.Chart(ctx, {
    type: 'line',
    data: {
      labels: APPROVAL_TREND.map(m => m.month),
      datasets: [
        {
          label: 'Approved',
          data: APPROVAL_TREND.map(m => m.approved),
          borderColor: 'rgba(16,185,129,1)',
          backgroundColor: 'rgba(16,185,129,0.1)',
          borderWidth: 2,
          pointBackgroundColor: 'rgba(16,185,129,1)',
          pointRadius: 4,
          tension: 0.4,
          fill: true,
        },
        {
          label: 'Rejected',
          data: APPROVAL_TREND.map(m => m.rejected),
          borderColor: 'rgba(244,63,94,1)',
          backgroundColor: 'rgba(244,63,94,0.08)',
          borderWidth: 2,
          pointBackgroundColor: 'rgba(244,63,94,1)',
          pointRadius: 4,
          tension: 0.4,
          fill: true,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          labels: { color: '#8a9bbf', font: { size: 12 }, padding: 16, usePointStyle: true }
        },
        tooltip: {
          backgroundColor: 'rgba(11,15,36,0.95)',
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          padding: 12,
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#4a5a7a', font: { size: 11 } } },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#4a5a7a', font: { size: 11 }, stepSize: 5 },
          min: 0
        }
      }
    }
  });
}

// ─── NPA Alerts ────────────────────────────────────────────────
function renderNPAAlerts() {
  const tbody = document.getElementById('npa-tbody');
  if (!tbody) return;
  tbody.innerHTML = NPA_ALERTS.map(npa => {
    const riskClass = `dpd-${npa.risk}`;
    const rowClass  = `npa-row-${npa.risk}`;
    return `
      <tr class="${rowClass}">
        <td><strong style="color:var(--text-primary)">${npa.name}</strong><div style="font-size:11px;color:var(--text-muted);font-family:monospace">${npa.id}</div></td>
        <td style="font-family:monospace;color:var(--text-muted)">${npa.loanId}</td>
        <td style="color:var(--blue);font-weight:700">${formatINR(npa.amount)}</td>
        <td style="color:var(--rose);font-weight:700">${formatINR(npa.outstanding)}</td>
        <td><span class="dpd-badge ${riskClass}">${npa.dpd} DPD</span></td>
        <td>${formatDate(npa.lastPayment)}</td>
        <td>
          <span class="badge ${npa.risk === 'high' ? 'badge-danger' : npa.risk === 'medium' ? 'badge-warning' : 'badge-info'}">
            ${npa.risk.charAt(0).toUpperCase() + npa.risk.slice(1)} Risk
          </span>
        </td>
      </tr>`;
  }).join('');
}

// ─── TAT Heatmap ──────────────────────────────────────────────
function renderTATHeatmap() {
  const container = document.getElementById('tat-heatmap');
  if (!container) return;

  const rows = [
    { label: 'All Loans',      values: TAT_DATA.values },
    { label: 'Home Loans',     values: TAT_DATA.homeLoans },
    { label: 'Personal Loans', values: TAT_DATA.personalLoans },
    { label: 'Business Loans', values: TAT_DATA.businessLoans },
  ];

  const allVals = rows.flatMap(r => r.values);
  const minVal  = Math.min(...allVals);
  const maxVal  = Math.max(...allVals);

  function hotClass(val) {
    const pct = (val - minVal) / (maxVal - minVal);
    if (pct < 0.17) return 'hot-1';
    if (pct < 0.33) return 'hot-2';
    if (pct < 0.50) return 'hot-3';
    if (pct < 0.67) return 'hot-4';
    if (pct < 0.83) return 'hot-5';
    return 'hot-6';
  }

  container.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
      <div style="width:100px"></div>
      <div class="tat-bars">
        ${TAT_DATA.days.map(d => `<div class="tat-day-label">${d}</div>`).join('')}
      </div>
    </div>
    ${rows.map(row => `
      <div class="tat-row">
        <div class="tat-label">${row.label}</div>
        <div class="tat-bars">
          ${row.values.map((v, i) => `
            <div class="tat-cell ${hotClass(v)}" title="${TAT_DATA.days[i]}: ${v} days">${v}</div>
          `).join('')}
        </div>
      </div>
    `).join('')}
    <div style="display:flex;align-items:center;gap:8px;margin-top:16px;font-size:12px;color:var(--text-muted)">
      <span>Low TAT</span>
      <div style="display:flex;gap:3px">
        ${['hot-1','hot-2','hot-3','hot-4','hot-5','hot-6'].map(c =>
          `<div style="width:24px;height:12px;border-radius:3px" class="tat-cell ${c}"></div>`
        ).join('')}
      </div>
      <span>High TAT</span>
    </div>`;
}

// ─── Loan Type Distribution ────────────────────────────────────
function renderLoanDistribution() {
  const apps = AppState.applications;
  const total = apps.length;
  const types = {};
  apps.forEach(a => { types[a.loanType] = (types[a.loanType] || 0) + 1; });

  const colors = {
    'Home Loan':      'linear-gradient(90deg,#4f8ef7,#2563eb)',
    'Personal Loan':  'linear-gradient(90deg,#8b5cf6,#6d28d9)',
    'Business Loan':  'linear-gradient(90deg,#f59e0b,#d97706)',
    'Education Loan': 'linear-gradient(90deg,#10b981,#059669)',
    'Vehicle Loan':   'linear-gradient(90deg,#06b6d4,#0891b2)',
  };

  const container = document.getElementById('loan-distribution');
  if (!container) return;
  container.innerHTML = `<div class="distribution-grid">
    ${Object.entries(types).sort((a,b)=>b[1]-a[1]).map(([type, count]) => {
      const pct = Math.round((count / total) * 100);
      return `
        <div class="dist-item">
          <div class="dist-header">
            <div class="dist-name">${type}</div>
            <div class="dist-pct">${pct}%</div>
          </div>
          <div class="dist-bar-track">
            <div class="dist-bar-fill" style="width:${pct}%;background:${colors[type]||'var(--blue)'}"></div>
          </div>
        </div>`;
    }).join('')}
  </div>`;
}
