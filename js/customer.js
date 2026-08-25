// ============================================================
//  LoanFlow — Customer Portal Logic
// ============================================================
import { AppState, DOCUMENT_TYPES, LOAN_TYPES, CURRENT_CUSTOMER } from './data.js';
import {
  formatINR, formatDate, statusClass, statusLabel,
  calculateEMI, amortizationSchedule, animateCounter, daysBetween
} from './utils.js';

let currentView = 'dashboard';
let applyStep = 0;
let showAmortization = false;

export function initCustomer() {
  renderNav();
  showView('dashboard');
}

// ─── Navigation ─────────────────────────────────────────────
function renderNav() {
  const customer = AppState.getCustomerById(CURRENT_CUSTOMER);
  document.getElementById('cust-avatar').textContent = customer.name.split(' ').map(n=>n[0]).join('');
  document.getElementById('cust-avatar').title = customer.name;
}

function showView(view) {
  currentView = view;
  document.querySelectorAll('.customer-view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.sidebar-item[data-view]').forEach(item => {
    item.classList.toggle('active', item.dataset.view === view);
  });
  const target = document.getElementById(`cust-view-${view}`);
  if (target) target.classList.add('active');

  switch(view) {
    case 'dashboard': renderDashboard(); break;
    case 'apply':     renderApplyForm(); break;
    case 'emi':       renderEmiCalculator(); break;
    case 'documents': renderDocuments(); break;
    case 'history':   renderHistory(); break;
  }
}

// ─── Dashboard ───────────────────────────────────────────────
function renderDashboard() {
  const customer = AppState.getCustomerById(CURRENT_CUSTOMER);
  const apps = AppState.getApplicationsByCustomer(CURRENT_CUSTOMER);
  const active = apps.find(a => ['pending','under-review','approved','disbursed','escalated'].includes(a.status));

  document.getElementById('cust-welcome-name').textContent = customer.name.split(' ')[0];
  document.getElementById('cust-app-count').textContent = apps.length;
  document.getElementById('cust-cibil').textContent = customer.cibil;

  if (active) renderActiveLoan(active);
  else {
    document.getElementById('cust-active-loan').innerHTML = `
      <div class="empty-state">
        <i class="fas fa-file-invoice-dollar"></i>
        <p>No active loan applications. <a href="#" onclick="window._showCustomerView('apply')" style="color:var(--blue)">Apply now</a></p>
      </div>`;
  }

  // Mini KPIs
  const disbursed = apps.filter(a=>a.status==='disbursed').reduce((s,a)=>s+a.amount,0);
  animateCounter(document.getElementById('cust-total-disbursed'), disbursed, 1000, '₹', '');
  document.getElementById('cust-total-disbursed').textContent = formatINR(disbursed);
}

function renderActiveLoan(app) {
  const STEPS = [
    { key: 'submitted',   label: 'Submitted' },
    { key: 'under-review', label: 'Review' },
    { key: 'approved',    label: 'Approved' },
    { key: 'disbursed',   label: 'Disbursed' },
  ];
  const statusOrder = { 'pending': 0, 'under-review': 1, 'approved': 2, 'disbursed': 3, 'rejected': 2, 'escalated': 1 };
  const currentStep = statusOrder[app.status] ?? 0;
  const fillPct = (currentStep / (STEPS.length - 1)) * 100;

  const emi = calculateEMI(app.amount, app.rate, app.tenure);

  document.getElementById('cust-active-loan').innerHTML = `
    <div class="glass-card loan-card fade-up">
      <div class="loan-card-top">
        <div>
          <div class="loan-id">#${app.id}</div>
          <div class="loan-type">${app.loanType}</div>
          <div style="margin-top:8px">${badgeHTML(app.status)}</div>
        </div>
        <div>
          <div class="loan-amount">${formatINR(app.amount)}</div>
          <div class="loan-amount-label">Loan Amount</div>
        </div>
      </div>

      <div class="status-progress">
        <div class="progress-steps" style="position:relative">
          <div class="progress-fill" style="width:${fillPct}%"></div>
          ${STEPS.map((s, i) => `
            <div class="p-step ${i < currentStep ? 'done' : (i === currentStep ? 'active' : '')}">
              <div class="p-step-dot">${i < currentStep ? '<i class="fas fa-check"></i>' : (i+1)}</div>
              <div class="p-step-label">${s.label}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="loan-details-grid">
        <div class="loan-detail-item">
          <div class="loan-detail-label">Tenure</div>
          <div class="loan-detail-value">${app.tenure} Months</div>
        </div>
        <div class="loan-detail-item">
          <div class="loan-detail-label">Interest Rate</div>
          <div class="loan-detail-value">${app.rate}% p.a.</div>
        </div>
        <div class="loan-detail-item">
          <div class="loan-detail-label">Monthly EMI</div>
          <div class="loan-detail-value" style="color:var(--blue)">${formatINR(emi)}</div>
        </div>
        <div class="loan-detail-item">
          <div class="loan-detail-label">Applied On</div>
          <div class="loan-detail-value">${formatDate(app.appliedOn)}</div>
        </div>
        <div class="loan-detail-item">
          <div class="loan-detail-label">Last Updated</div>
          <div class="loan-detail-value">${formatDate(app.updatedOn)}</div>
        </div>
        <div class="loan-detail-item">
          <div class="loan-detail-label">Days in Process</div>
          <div class="loan-detail-value">${daysBetween(app.appliedOn)} Days</div>
        </div>
      </div>
    </div>`;
}

// ─── Apply Form (Multi-Step) ──────────────────────────────────
function renderApplyForm() {
  applyStep = 0;
  const form = document.getElementById('cust-view-apply');
  if (!form) return;
  const customer = AppState.getCustomerById(CURRENT_CUSTOMER);

  form.innerHTML = `
    <button class="back-btn" onclick="window._showCustomerView('dashboard')">
      <i class="fas fa-arrow-left"></i> Back to Dashboard
    </button>
    <div class="page-header">
      <div class="page-title">Apply for a Loan</div>
      <div class="page-subtitle">Complete the form in 3 easy steps</div>
    </div>

    <div class="stepper" id="apply-stepper">
      ${['Personal Info', 'Loan Details', 'Review & Submit'].map((s, i) => `
        <div class="step ${i===0?'active':''}" id="apply-step-${i}">
          <div class="step-circle">${i+1}</div>
          <div class="step-label">${s}</div>
        </div>
      `).join('')}
    </div>

    <div class="glass-card" style="padding:32px">
      <!-- Step 0: Personal Info -->
      <div class="form-step active" id="form-step-0">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input class="form-control" id="apply-name" value="${customer.name}" placeholder="Your full name">
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input class="form-control" id="apply-email" type="email" value="${customer.email}" placeholder="email@example.com">
          </div>
          <div class="form-group">
            <label class="form-label">Mobile Number</label>
            <input class="form-control" id="apply-phone" value="${customer.phone}" placeholder="10-digit number">
          </div>
          <div class="form-group">
            <label class="form-label">Employer / Business</label>
            <input class="form-control" id="apply-employer" value="${customer.employer}" placeholder="Company name">
          </div>
          <div class="form-group">
            <label class="form-label">Monthly Income (₹)</label>
            <input class="form-control" id="apply-income" type="number" value="${customer.income}" placeholder="Monthly income">
          </div>
          <div class="form-group">
            <label class="form-label">City</label>
            <input class="form-control" id="apply-city" value="${customer.city}" placeholder="City">
          </div>
        </div>
        <div class="step-nav">
          <div></div>
          <button class="btn btn-primary" onclick="window._applyNextStep(1)">Next <i class="fas fa-arrow-right"></i></button>
        </div>
      </div>

      <!-- Step 1: Loan Details -->
      <div class="form-step" id="form-step-1">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Loan Type</label>
            <select class="form-control" id="apply-type">
              ${LOAN_TYPES.map(t=>`<option>${t}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Loan Amount (₹)</label>
            <input class="form-control" id="apply-amount" type="number" placeholder="e.g. 500000">
          </div>
          <div class="form-group">
            <label class="form-label">Tenure (Months)</label>
            <select class="form-control" id="apply-tenure">
              ${[12,24,36,48,60,84,120,180,240,300].map(t=>`<option value="${t}">${t} months (${(t/12).toFixed(1)} yrs)</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Purpose of Loan</label>
            <input class="form-control" id="apply-purpose" placeholder="Briefly describe the purpose">
          </div>
        </div>
        <div class="form-group form-grid full">
          <div class="form-group">
            <label class="form-label">Additional Comments (Optional)</label>
            <textarea class="form-control" id="apply-comments" placeholder="Any additional information for the bank officer..."></textarea>
          </div>
        </div>
        <div class="step-nav">
          <button class="btn btn-ghost" onclick="window._applyNextStep(0)"><i class="fas fa-arrow-left"></i> Back</button>
          <button class="btn btn-primary" onclick="window._applyNextStep(2)">Review <i class="fas fa-arrow-right"></i></button>
        </div>
      </div>

      <!-- Step 2: Review -->
      <div class="form-step" id="form-step-2">
        <div id="apply-review-content"></div>
        <div class="step-nav">
          <button class="btn btn-ghost" onclick="window._applyNextStep(1)"><i class="fas fa-arrow-left"></i> Back</button>
          <button class="btn btn-success" onclick="window._submitApplication()"><i class="fas fa-paper-plane"></i> Submit Application</button>
        </div>
      </div>
    </div>`;
}

window._applyNextStep = function(step) {
  const prev = applyStep;
  // Validate step 0
  if (prev === 0 && step === 1) {
    const name = document.getElementById('apply-name')?.value;
    if (!name) { showToast('Please enter your full name', 'error'); return; }
  }
  // Validate step 1
  if (prev === 1 && step === 2) {
    const amt = document.getElementById('apply-amount')?.value;
    if (!amt || Number(amt) < 10000) { showToast('Please enter a valid loan amount (min ₹10,000)', 'error'); return; }
    renderApplyReview();
  }
  applyStep = step;
  document.querySelectorAll('.form-step').forEach((s,i) => s.classList.toggle('active', i === step));
  document.querySelectorAll('#apply-stepper .step').forEach((s,i) => {
    s.classList.remove('active','completed');
    if (i < step) s.classList.add('completed');
    else if (i === step) s.classList.add('active');
  });
};

function renderApplyReview() {
  const data = {
    name:    document.getElementById('apply-name')?.value,
    email:   document.getElementById('apply-email')?.value,
    phone:   document.getElementById('apply-phone')?.value,
    type:    document.getElementById('apply-type')?.value,
    amount:  Number(document.getElementById('apply-amount')?.value),
    tenure:  Number(document.getElementById('apply-tenure')?.value),
    purpose: document.getElementById('apply-purpose')?.value,
  };
  const emi = calculateEMI(data.amount, 10.5, data.tenure);
  document.getElementById('apply-review-content').innerHTML = `
    <div class="section-title"><i class="fas fa-check-circle"></i> Review Your Application</div>
    <div class="grid-2" style="margin-bottom:20px">
      <div><div class="form-label">Name</div><div style="color:var(--text-primary);font-weight:600">${data.name}</div></div>
      <div><div class="form-label">Email</div><div style="color:var(--text-primary);font-weight:600">${data.email}</div></div>
      <div><div class="form-label">Loan Type</div><div style="color:var(--text-primary);font-weight:600">${data.type}</div></div>
      <div><div class="form-label">Loan Amount</div><div style="color:var(--blue);font-weight:700;font-size:18px">${formatINR(data.amount)}</div></div>
      <div><div class="form-label">Tenure</div><div style="color:var(--text-primary);font-weight:600">${data.tenure} Months</div></div>
      <div><div class="form-label">Est. Monthly EMI</div><div style="color:var(--emerald);font-weight:700;font-size:18px">${formatINR(emi)}</div></div>
    </div>
    <div style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.2);border-radius:var(--radius-md);padding:14px 16px;font-size:13px;color:var(--amber)">
      <i class="fas fa-info-circle" style="margin-right:6px"></i>
      Interest rate shown (10.5%) is indicative. Final rate will be decided post credit assessment.
    </div>`;
}

window._submitApplication = function() {
  const amount = Number(document.getElementById('apply-amount')?.value);
  const tenure = Number(document.getElementById('apply-tenure')?.value);
  const type   = document.getElementById('apply-type')?.value;
  const purpose = document.getElementById('apply-purpose')?.value;

  const newApp = {
    id: 'LF2024' + String(Date.now()).slice(-4),
    customerId: CURRENT_CUSTOMER,
    loanType: type,
    amount, tenure,
    rate: 10.5,
    status: 'pending',
    appliedOn: new Date().toISOString().split('T')[0],
    updatedOn: new Date().toISOString().split('T')[0],
    officerId: null,
    purpose,
    comments: '',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'missing', bank_stmt: 'missing', salary: 'missing', property: 'missing' },
    rejectionReason: null,
  };
  AppState.applications.push(newApp);
  showToast('Application submitted successfully! 🎉', 'success');
  setTimeout(() => window._showCustomerView('dashboard'), 1200);
};

// ─── EMI Calculator ───────────────────────────────────────────
function renderEmiCalculator() {
  const el = document.getElementById('cust-view-emi');
  if (!el) return;
  el.innerHTML = `
    <div class="page-header">
      <div class="page-title">EMI Calculator</div>
      <div class="page-subtitle">Plan your loan repayment with our interactive calculator</div>
    </div>

    <div class="grid-2">
      <div class="glass-card emi-calculator">
        <div class="slider-group">
          <div class="slider-header">
            <span class="slider-label">Loan Amount</span>
            <span class="slider-value" id="emi-amount-val">₹5,00,000</span>
          </div>
          <input type="range" class="range-input" id="emi-amount" min="50000" max="10000000" step="50000" value="500000">
          <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:11px;color:var(--text-muted)">
            <span>₹50K</span><span>₹1 Cr</span>
          </div>
        </div>
        <div class="slider-group">
          <div class="slider-header">
            <span class="slider-label">Interest Rate</span>
            <span class="slider-value" id="emi-rate-val">10.5%</span>
          </div>
          <input type="range" class="range-input" id="emi-rate" min="5" max="24" step="0.5" value="10.5">
          <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:11px;color:var(--text-muted)">
            <span>5%</span><span>24%</span>
          </div>
        </div>
        <div class="slider-group">
          <div class="slider-header">
            <span class="slider-label">Tenure</span>
            <span class="slider-value" id="emi-tenure-val">60 Months</span>
          </div>
          <input type="range" class="range-input" id="emi-tenure" min="6" max="360" step="6" value="60">
          <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:11px;color:var(--text-muted)">
            <span>6M</span><span>360M</span>
          </div>
        </div>

        <div class="emi-result">
          <div class="emi-label">Monthly EMI</div>
          <div class="emi-amount" id="emi-monthly">₹10,747</div>
          <div class="emi-sub">per month for 60 months</div>
        </div>

        <div class="emi-summary-grid">
          <div class="emi-summary-item">
            <div class="emi-summary-value" id="emi-principal">₹5,00,000</div>
            <div class="emi-summary-label">Principal</div>
          </div>
          <div class="emi-summary-item">
            <div class="emi-summary-value" id="emi-interest" style="color:var(--rose)">₹1,44,820</div>
            <div class="emi-summary-label">Total Interest</div>
          </div>
          <div class="emi-summary-item">
            <div class="emi-summary-value" id="emi-total" style="color:var(--amber)">₹6,44,820</div>
            <div class="emi-summary-label">Total Payable</div>
          </div>
        </div>
      </div>

      <div class="glass-card" style="padding:24px">
        <div class="section-title" style="margin-bottom:20px"><i class="fas fa-chart-pie"></i> Breakup</div>
        <div class="chart-container" style="height:220px">
          <canvas id="emi-chart"></canvas>
        </div>
        <div style="margin-top:16px">
          <button class="amortization-toggle" id="amort-toggle" onclick="window._toggleAmortization()">
            <i class="fas fa-chevron-down" id="amort-chevron"></i> View Amortization Schedule
          </button>
        </div>
      </div>
    </div>

    <div id="amortization-section" style="display:none;margin-top:24px">
      <div class="glass-card" style="overflow:hidden">
        <div style="padding:20px 24px;border-bottom:1px solid var(--border)">
          <div class="section-title" style="margin:0"><i class="fas fa-table"></i> Amortization Schedule</div>
        </div>
        <div class="amortization-table-wrap">
          <table>
            <thead><tr>
              <th>Month</th><th>EMI (₹)</th><th>Principal (₹)</th><th>Interest (₹)</th><th>Balance (₹)</th>
            </tr></thead>
            <tbody id="amort-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>`;

  setupEmiListeners();
  updateEmi();
}

let emiChart = null;
function setupEmiListeners() {
  ['emi-amount','emi-rate','emi-tenure'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateEmi);
  });
}

function updateEmi() {
  const amount  = Number(document.getElementById('emi-amount')?.value  || 500000);
  const rate    = Number(document.getElementById('emi-rate')?.value    || 10.5);
  const tenure  = Number(document.getElementById('emi-tenure')?.value  || 60);

  if(document.getElementById('emi-amount-val')) document.getElementById('emi-amount-val').textContent = formatINR(amount);
  if(document.getElementById('emi-rate-val'))   document.getElementById('emi-rate-val').textContent   = rate + '%';
  if(document.getElementById('emi-tenure-val')) document.getElementById('emi-tenure-val').textContent = tenure + ' Months';

  const emi = calculateEMI(amount, rate, tenure);
  const totalPayable = emi * tenure;
  const totalInterest = totalPayable - amount;

  if(document.getElementById('emi-monthly'))  document.getElementById('emi-monthly').textContent  = formatINR(emi);
  if(document.getElementById('emi-principal')) document.getElementById('emi-principal').textContent = formatINR(amount);
  if(document.getElementById('emi-interest'))  document.getElementById('emi-interest').textContent  = formatINR(Math.round(totalInterest));
  if(document.getElementById('emi-total'))     document.getElementById('emi-total').textContent     = formatINR(Math.round(totalPayable));
  if(document.getElementById('emi-monthly'))   document.querySelector('.emi-sub').textContent = `per month for ${tenure} months`;

  // Update donut chart
  if (window.Chart) {
    const ctx = document.getElementById('emi-chart');
    if (ctx) {
      if (emiChart) emiChart.destroy();
      emiChart = new window.Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Principal', 'Interest'],
          datasets: [{
            data: [amount, Math.round(totalInterest)],
            backgroundColor: ['rgba(79,142,247,0.8)', 'rgba(244,63,94,0.8)'],
            borderColor: ['rgba(79,142,247,1)', 'rgba(244,63,94,1)'],
            borderWidth: 2,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#8a9bbf', font: { size: 12 }, padding: 16 } },
            tooltip: { callbacks: { label: ctx => ' ' + formatINR(ctx.raw) } }
          },
          cutout: '68%'
        }
      });
    }
  }

  // Amortization table
  if (showAmortization) renderAmortizationTable(amount, rate, tenure);
}

function renderAmortizationTable(amount, rate, tenure) {
  const schedule = amortizationSchedule(amount, rate, tenure);
  const tbody = document.getElementById('amort-tbody');
  if (!tbody) return;
  tbody.innerHTML = schedule.map(row => `
    <tr>
      <td>${row.month}</td>
      <td>${formatINR(row.emi)}</td>
      <td style="color:var(--blue)">${formatINR(row.principal)}</td>
      <td style="color:var(--rose)">${formatINR(row.interest)}</td>
      <td>${formatINR(row.balance)}</td>
    </tr>`).join('');
}

window._toggleAmortization = function() {
  showAmortization = !showAmortization;
  const section = document.getElementById('amortization-section');
  const chevron = document.getElementById('amort-chevron');
  const toggle  = document.getElementById('amort-toggle');
  if (!section) return;
  section.style.display = showAmortization ? 'block' : 'none';
  if (chevron) chevron.style.transform = showAmortization ? 'rotate(180deg)' : '';
  if (toggle)  toggle.innerHTML = `<i class="fas fa-chevron-${showAmortization?'up':'down'}" id="amort-chevron" style="transform:${showAmortization?'rotate(180deg)':''}"></i> ${showAmortization?'Hide':'View'} Amortization Schedule`;
  if (showAmortization) {
    const amount = Number(document.getElementById('emi-amount')?.value || 500000);
    const rate   = Number(document.getElementById('emi-rate')?.value   || 10.5);
    const tenure = Number(document.getElementById('emi-tenure')?.value || 60);
    renderAmortizationTable(amount, rate, tenure);
  }
};

// ─── Document Tracker ────────────────────────────────────────
function renderDocuments() {
  const apps = AppState.getApplicationsByCustomer(CURRENT_CUSTOMER);
  const active = apps.find(a => !['rejected'].includes(a.status));
  const el = document.getElementById('cust-view-documents');
  if (!el) return;

  if (!active) {
    el.innerHTML = `<div class="page-header"><div class="page-title">Document Tracker</div></div>
      <div class="empty-state"><i class="fas fa-folder-open"></i><p>No active application. Apply first to track documents.</p></div>`;
    return;
  }

  const docs = active.documents;
  const uploaded = Object.values(docs).filter(s=>s==='uploaded').length;
  const total    = DOCUMENT_TYPES.length;

  el.innerHTML = `
    <div class="page-header">
      <div class="page-title">Document Tracker</div>
      <div class="page-subtitle">Application #${active.id} · ${uploaded}/${total} documents submitted</div>
    </div>
    <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-md);height:8px;margin-bottom:28px;overflow:hidden">
      <div style="height:100%;width:${(uploaded/total)*100}%;background:linear-gradient(90deg,var(--blue),var(--violet));border-radius:4px;transition:width 1s ease"></div>
    </div>
    <div class="doc-list" id="doc-list"></div>`;

  const docList = document.getElementById('doc-list');
  DOCUMENT_TYPES.forEach(doc => {
    const status = docs[doc.id] || 'missing';
    const iconMap = { uploaded: 'fa-check', pending: 'fa-clock', missing: 'fa-times' };
    const div = document.createElement('div');
    div.className = 'doc-item';
    div.innerHTML = `
      <div class="doc-left">
        <div class="doc-icon ${status}"><i class="fas ${iconMap[status]}"></i></div>
        <div>
          <div class="doc-name">${doc.label}${doc.required ? '<span>*Required</span>' : ''}</div>
          <div class="doc-status-text ${status}">${status.charAt(0).toUpperCase()+status.slice(1)}</div>
        </div>
      </div>
      ${status !== 'uploaded' ? `<button class="doc-upload-btn" onclick="window._simulateUpload('${active.id}','${doc.id}',this)">
        <i class="fas fa-upload" style="margin-right:6px"></i>Upload
      </button>` : `<div class="badge badge-success">Verified</div>`}`;
    docList.appendChild(div);
  });
}

window._simulateUpload = function(appId, docId, btn) {
  btn.innerHTML = '<i class="fas fa-spinner fa-spin" style="margin-right:6px"></i>Uploading...';
  btn.disabled = true;
  setTimeout(() => {
    const app = AppState.getApplicationById(appId);
    if (app) {
      app.documents[docId] = 'uploaded';
      AppState.updateApplication(appId, { documents: app.documents });
    }
    showToast(`Document uploaded successfully!`, 'success');
    renderDocuments();
  }, 1500);
};

// ─── History ─────────────────────────────────────────────────
function renderHistory() {
  const apps = AppState.getApplicationsByCustomer(CURRENT_CUSTOMER);
  const el = document.getElementById('cust-view-history');
  if (!el) return;

  el.innerHTML = `
    <div class="page-header">
      <div class="page-title">Application History</div>
      <div class="page-subtitle">All your loan applications (${apps.length} total)</div>
    </div>
    <div id="history-list"></div>`;

  const list = document.getElementById('history-list');
  if (!apps.length) {
    list.innerHTML = `<div class="empty-state"><i class="fas fa-history"></i><p>No applications yet.</p></div>`;
    return;
  }

  apps.sort((a,b) => new Date(b.appliedOn) - new Date(a.appliedOn)).forEach((app, idx) => {
    const emi = calculateEMI(app.amount, app.rate, app.tenure);
    const div = document.createElement('div');
    div.className = 'glass-card history-card fade-up';
    div.style.animationDelay = `${idx * 0.06}s`;
    div.innerHTML = `
      <div class="history-card-top">
        <div>
          <div class="history-loan-id">#${app.id}</div>
          <div style="font-size:16px;font-weight:700;margin-top:4px">${app.loanType}</div>
        </div>
        ${badgeHTML(app.status)}
      </div>
      <div class="history-card-bottom">
        <div class="history-detail"><div class="history-detail-label">Amount</div><div class="history-detail-value" style="color:var(--blue)">${formatINR(app.amount)}</div></div>
        <div class="history-detail"><div class="history-detail-label">Tenure</div><div class="history-detail-value">${app.tenure}M</div></div>
        <div class="history-detail"><div class="history-detail-label">Rate</div><div class="history-detail-value">${app.rate}%</div></div>
        <div class="history-detail"><div class="history-detail-label">EMI</div><div class="history-detail-value">${formatINR(emi)}/mo</div></div>
        <div class="history-detail"><div class="history-detail-label">Applied</div><div class="history-detail-value">${formatDate(app.appliedOn)}</div></div>
      </div>
      ${app.rejectionReason ? `<div style="margin-top:12px;padding:10px 14px;background:rgba(244,63,94,0.08);border:1px solid rgba(244,63,94,0.2);border-radius:var(--radius-md);font-size:13px;color:var(--rose)"><i class="fas fa-exclamation-triangle" style="margin-right:6px"></i>${app.rejectionReason}</div>` : ''}`;
    list.appendChild(div);
  });
}

// ─── Helpers ─────────────────────────────────────────────────
function badgeHTML(status) {
  return `<span class="badge ${statusClass(status)}">${statusLabel(status)}</span>`;
}

// Global bridge
window._showCustomerView = showView;
