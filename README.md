# 🏦 LoanFlow — Loan Application & Approval Tracker

> A full-stack **demo** web application simulating a real-world banking loan lifecycle — built with pure HTML, CSS, and Vanilla JavaScript. No backend required.

---

## 🚀 Live Preview

| Platform | Deploy Link |
|----------|------------|
| GitHub Pages | `https://<your-username>.github.io/loanflow/` |
| Netlify      | Drag & drop the folder at [netlify.com/drop](https://app.netlify.com/drop) |
| Vercel       | Import repo → auto-deploy |

---

## 📋 Project Overview

LoanFlow provides **3 fully functional surfaces**, each accessible from the landing page:

| Surface | Audience | Key Features |
|---------|----------|-------------|
| 📱 **Customer Portal** | Loan applicants | Apply, track status, EMI calculator, document upload |
| 🖥️ **Bank Officer Dashboard** | Loan officers | Queue management, CIBIL gauge, approve/reject workflow |
| 📊 **Branch Manager Analytics** | Branch managers | KPI cards, Chart.js charts, NPA alerts, TAT heatmap |

---

## 🗂️ File Structure

```
loanflow/
├── index.html              # Single entry point — all 3 portals
├── css/
│   ├── main.css            # Design tokens, shared components
│   ├── landing.css         # Landing role-selector page
│   ├── customer.css        # Customer portal styles
│   ├── officer.css         # Officer dashboard styles
│   └── manager.css         # Manager analytics styles
├── js/
│   ├── data.js             # Mock data store (applications, customers, KPIs)
│   ├── router.js           # Hash-based SPA router
│   ├── customer.js         # Customer portal logic
│   ├── officer.js          # Officer dashboard logic
│   ├── manager.js          # Manager analytics + Chart.js
│   └── utils.js            # Shared helpers (EMI calc, formatters)
└── README.md
```

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Background | `#07091a` (deep navy) |
| Primary Blue | `#4f8ef7` |
| Success Green | `#10b981` |
| Warning Amber | `#f59e0b` |
| Danger Rose | `#f43f5e` |
| Theme | Dark glassmorphism |
| Fonts | Outfit (headings) + Inter (body) |
| Charts | Chart.js v4 |
| Icons | Font Awesome 6 |

---

## ✨ Features

### 📱 Customer Portal
- ✅ Multi-step loan application form (Personal Info → Loan Details → Review)
- ✅ Real-time loan status tracker with animated progress stepper
- ✅ Interactive EMI calculator (amount / rate / tenure sliders)
- ✅ Donut chart: principal vs interest breakup
- ✅ Full amortization schedule table
- ✅ Document upload tracker with simulated upload
- ✅ Application history with rejection reason display

### 🖥️ Bank Officer Dashboard
- ✅ Application queue with filter tabs (All / Pending / Review / Approved etc.)
- ✅ Live search across name, ID, loan type
- ✅ CIBIL score gauge (SVG arc with needle)
- ✅ Eligibility quick check (CIBIL, income, documents, LTI ratio)
- ✅ Approve / Reject / Escalate modal with reason selector
- ✅ Decision updates reflect immediately in queue
- ✅ Real-time stats bar: Pending, Review, Today's Decisions, Escalated

### 📊 Branch Manager Analytics
- ✅ 8-card KPI dashboard with animated counters
- ✅ Monthly disbursement bar chart (Chart.js)
- ✅ Approval vs Rejection trend line chart
- ✅ NPA alerts table with High/Medium/Low risk color coding + DPD badges
- ✅ TAT heatmap by loan type and day of week
- ✅ Loan type distribution with animated fill bars

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Structure | HTML5 (semantic) |
| Styling | Vanilla CSS (CSS Variables, Glassmorphism) |
| Logic | Vanilla JavaScript (ES6 Modules) |
| Charts | [Chart.js v4](https://www.chartjs.org/) |
| Icons | [Font Awesome 6](https://fontawesome.com/) |
| Fonts | [Google Fonts](https://fonts.google.com/) — Outfit + Inter |
| Routing | Custom hash-based SPA router |
| Data | In-memory mock JavaScript objects |

---

## 🚀 Getting Started

### Option 1: Open Directly (Fastest)
> ⚠️ Some browsers block ES modules from `file://`. Use a local server instead.

### Option 2: VS Code Live Server (Recommended for local dev)
1. Install the **Live Server** extension in VS Code
2. Right-click `index.html` → **Open with Live Server**
3. Opens at `http://127.0.0.1:5500`

### Option 3: Python HTTP Server
```bash
# Python 3
python -m http.server 3000
# Then open: http://localhost:3000
```

### Option 4: Node.js
```bash
npx serve .
# Then open the URL shown in terminal
```

---

## 🌐 Deployment

### GitHub Pages
```bash
# 1. Create a GitHub repo and push your code
git init
git add .
git commit -m "feat: LoanFlow initial release"
git remote add origin https://github.com/<username>/loanflow.git
git push -u origin main

# 2. Go to Settings → Pages → Source: main branch → / (root)
# 3. Your site will be live at https://<username>.github.io/loanflow/
```

### Netlify (Drag & Drop)
1. Visit [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag the entire `loanflow/` folder onto the page
3. Done! Netlify gives you a live HTTPS URL instantly.

### Vercel
```bash
npx vercel
# Follow prompts — deploys in ~30 seconds
```

---

## 📊 Mock Data

The app ships with realistic mock data including:

| Entity | Count |
|--------|-------|
| Loan Applications | 10 |
| Customers | 7 |
| Bank Officers | 3 |
| NPA Alerts | 4 |
| Monthly KPI Records | 12 months |

**Default logged-in customer**: Arjun Mehta (CIBIL: 762, Income: ₹85,000/mo)

---

## 📐 EMI Formula

The EMI calculator uses the standard reducing balance formula:

```
EMI = P × r × (1 + r)^n
      ─────────────────
         (1 + r)^n - 1

Where:
  P = Principal loan amount
  r = Monthly interest rate (Annual Rate ÷ 12 ÷ 100)
  n = Loan tenure in months
```

---

## 🔒 Disclaimer

> This is a **demo application** for educational/portfolio purposes.
> No real financial data is processed. All customer and application data is fictional.
> Do not use this for actual banking operations.

---

## 👨‍💻 Author

Built with ❤️ as a fresher portfolio project.

**Recommended for**: Frontend Developer Portfolios, Banking Domain Projects, Fresher Internship Demos

---

## 📄 License

MIT License — free to use, modify, and distribute.
