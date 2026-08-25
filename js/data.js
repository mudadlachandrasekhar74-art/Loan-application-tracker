// ============================================================
//  LoanFlow — Mock Data Store
// ============================================================

export const LOAN_TYPES = ['Home Loan', 'Personal Loan', 'Business Loan', 'Education Loan', 'Vehicle Loan'];

export const DOCUMENT_TYPES = [
  { id: 'aadhaar',   label: 'Aadhaar Card',        required: true },
  { id: 'pan',       label: 'PAN Card',             required: true },
  { id: 'itr',       label: 'ITR (Last 2 Years)',   required: true },
  { id: 'bank_stmt', label: 'Bank Statement (6M)',  required: true },
  { id: 'salary',    label: 'Salary Slips (3M)',    required: false },
  { id: 'property',  label: 'Property Documents',   required: false },
];

export const OFFICERS = [
  { id: 'OFF001', name: 'Rajesh Kumar',   branch: 'Andheri West',   avatar: 'RK' },
  { id: 'OFF002', name: 'Priya Sharma',   branch: 'Bandra East',    avatar: 'PS' },
  { id: 'OFF003', name: 'Amit Verma',     branch: 'Powai',          avatar: 'AV' },
];

export const CUSTOMERS = [
  { id: 'CUST001', name: 'Arjun Mehta',      email: 'arjun.mehta@email.com',    phone: '9876543210', cibil: 762, income: 85000,  employer: 'Infosys Ltd',        city: 'Mumbai' },
  { id: 'CUST002', name: 'Sneha Patel',       email: 'sneha.patel@email.com',     phone: '9123456780', cibil: 708, income: 52000,  employer: 'TCS',                city: 'Pune' },
  { id: 'CUST003', name: 'Rohit Desai',       email: 'rohit.desai@email.com',     phone: '9988776655', cibil: 635, income: 38000,  employer: 'Self-Employed',      city: 'Nagpur' },
  { id: 'CUST004', name: 'Kavita Nair',       email: 'kavita.nair@email.com',     phone: '8877665544', cibil: 791, income: 120000, employer: 'Google India',       city: 'Bangalore' },
  { id: 'CUST005', name: 'Vikram Singh',      email: 'vikram.singh@email.com',    phone: '7766554433', cibil: 580, income: 28000,  employer: 'Retail Shop Owner',  city: 'Delhi' },
  { id: 'CUST006', name: 'Meera Krishnan',    email: 'meera.k@email.com',         phone: '9001122334', cibil: 740, income: 95000,  employer: 'Wipro',              city: 'Chennai' },
  { id: 'CUST007', name: 'Suresh Yadav',      email: 'suresh.y@email.com',        phone: '9871234560', cibil: 660, income: 42000,  employer: 'Ola Cabs',           city: 'Hyderabad' },
];

export const APPLICATIONS = [
  {
    id: 'LF202401', customerId: 'CUST001', loanType: 'Home Loan',       amount: 5000000, tenure: 240, rate: 8.5,
    status: 'disbursed',     appliedOn: '2024-01-10', updatedOn: '2024-02-05', officerId: 'OFF001',
    purpose: 'Purchase of 2BHK apartment in Andheri', comments: 'Strong profile, approved.',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'uploaded', bank_stmt: 'uploaded', salary: 'uploaded', property: 'uploaded' },
    rejectionReason: null,
  },
  {
    id: 'LF202402', customerId: 'CUST002', loanType: 'Personal Loan',   amount: 300000,  tenure: 36,  rate: 12.5,
    status: 'approved',      appliedOn: '2024-03-01', updatedOn: '2024-03-08', officerId: 'OFF002',
    purpose: 'Medical emergency expenses', comments: 'Good CIBIL, income sufficient.',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'uploaded', bank_stmt: 'uploaded', salary: 'uploaded', property: 'missing' },
    rejectionReason: null,
  },
  {
    id: 'LF202403', customerId: 'CUST003', loanType: 'Business Loan',   amount: 1500000, tenure: 60,  rate: 14.0,
    status: 'under-review',  appliedOn: '2024-04-15', updatedOn: '2024-04-16', officerId: 'OFF001',
    purpose: 'Expand manufacturing unit', comments: 'Low CIBIL — needs senior review.',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'pending', bank_stmt: 'uploaded', salary: 'missing', property: 'missing' },
    rejectionReason: null,
  },
  {
    id: 'LF202404', customerId: 'CUST004', loanType: 'Home Loan',       amount: 8000000, tenure: 300, rate: 8.2,
    status: 'pending',       appliedOn: '2024-05-20', updatedOn: '2024-05-20', officerId: null,
    purpose: '3BHK villa in Whitefield, Bangalore', comments: '',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'uploaded', bank_stmt: 'uploaded', salary: 'uploaded', property: 'pending' },
    rejectionReason: null,
  },
  {
    id: 'LF202405', customerId: 'CUST005', loanType: 'Personal Loan',   amount: 200000,  tenure: 24,  rate: 15.0,
    status: 'rejected',      appliedOn: '2024-02-10', updatedOn: '2024-02-14', officerId: 'OFF003',
    purpose: 'Debt consolidation', comments: 'CIBIL below threshold.',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'missing', bank_stmt: 'uploaded', salary: 'missing', property: 'missing' },
    rejectionReason: 'Low CIBIL score (580). Minimum required is 620.',
  },
  {
    id: 'LF202406', customerId: 'CUST006', loanType: 'Vehicle Loan',    amount: 900000,  tenure: 60,  rate: 9.5,
    status: 'pending',       appliedOn: '2024-05-22', updatedOn: '2024-05-22', officerId: null,
    purpose: 'Purchase of Honda City sedan', comments: '',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'uploaded', bank_stmt: 'uploaded', salary: 'uploaded', property: 'missing' },
    rejectionReason: null,
  },
  {
    id: 'LF202407', customerId: 'CUST007', loanType: 'Education Loan',  amount: 600000,  tenure: 84,  rate: 10.5,
    status: 'under-review',  appliedOn: '2024-05-18', updatedOn: '2024-05-19', officerId: 'OFF002',
    purpose: 'MBA from IIM Ahmedabad', comments: 'Institute verified. Checking income.',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'pending', bank_stmt: 'pending', salary: 'missing', property: 'missing' },
    rejectionReason: null,
  },
  {
    id: 'LF202408', customerId: 'CUST001', loanType: 'Vehicle Loan',    amount: 700000,  tenure: 60,  rate: 9.0,
    status: 'escalated',     appliedOn: '2024-05-05', updatedOn: '2024-05-10', officerId: 'OFF001',
    purpose: 'Purchase of Maruti Swift', comments: 'High loan-to-income ratio flagged.',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'uploaded', bank_stmt: 'uploaded', salary: 'uploaded', property: 'missing' },
    rejectionReason: null,
  },
  {
    id: 'LF202409', customerId: 'CUST002', loanType: 'Business Loan',   amount: 2000000, tenure: 84,  rate: 13.5,
    status: 'pending',       appliedOn: '2024-05-23', updatedOn: '2024-05-23', officerId: null,
    purpose: 'Open a new retail outlet in Pune', comments: '',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'uploaded', bank_stmt: 'uploaded', salary: 'missing', property: 'pending' },
    rejectionReason: null,
  },
  {
    id: 'LF202410', customerId: 'CUST004', loanType: 'Personal Loan',   amount: 500000,  tenure: 48,  rate: 11.5,
    status: 'approved',      appliedOn: '2024-04-02', updatedOn: '2024-04-06', officerId: 'OFF003',
    purpose: 'Home renovation', comments: 'Excellent profile.',
    documents: { aadhaar: 'uploaded', pan: 'uploaded', itr: 'uploaded', bank_stmt: 'uploaded', salary: 'uploaded', property: 'missing' },
    rejectionReason: null,
  },
];

// Monthly disbursement data (last 12 months)
export const MONTHLY_DISBURSEMENT = [
  { month: 'Jun 23', amount: 12400000, count: 8 },
  { month: 'Jul 23', amount: 15600000, count: 11 },
  { month: 'Aug 23', amount: 11800000, count: 9 },
  { month: 'Sep 23', amount: 18200000, count: 14 },
  { month: 'Oct 23', amount: 22100000, count: 17 },
  { month: 'Nov 23', amount: 19800000, count: 15 },
  { month: 'Dec 23', amount: 25300000, count: 20 },
  { month: 'Jan 24', amount: 28700000, count: 22 },
  { month: 'Feb 24', amount: 24500000, count: 19 },
  { month: 'Mar 24', amount: 31200000, count: 25 },
  { month: 'Apr 24', amount: 29800000, count: 23 },
  { month: 'May 24', amount: 35100000, count: 28 },
];

// Approval vs Rejection monthly trend
export const APPROVAL_TREND = [
  { month: 'Jun 23', approved: 6,  rejected: 2  },
  { month: 'Jul 23', approved: 9,  rejected: 2  },
  { month: 'Aug 23', approved: 7,  rejected: 2  },
  { month: 'Sep 23', approved: 11, rejected: 3  },
  { month: 'Oct 23', approved: 13, rejected: 4  },
  { month: 'Nov 23', approved: 12, rejected: 3  },
  { month: 'Dec 23', approved: 16, rejected: 4  },
  { month: 'Jan 24', approved: 18, rejected: 4  },
  { month: 'Feb 24', approved: 15, rejected: 4  },
  { month: 'Mar 24', approved: 20, rejected: 5  },
  { month: 'Apr 24', approved: 18, rejected: 5  },
  { month: 'May 24', approved: 22, rejected: 6  },
];

// NPA (Non-Performing Assets) alerts
export const NPA_ALERTS = [
  { id: 'NPA001', customerId: 'CUST003', loanId: 'LF202403', name: 'Rohit Desai',  amount: 1500000, dpd: 92,  risk: 'high',   lastPayment: '2024-02-15', outstanding: 1380000 },
  { id: 'NPA002', customerId: 'CUST005', loanId: 'LF202405', name: 'Vikram Singh', amount: 200000,  dpd: 45,  risk: 'medium', lastPayment: '2024-04-01', outstanding: 165000  },
  { id: 'NPA003', customerId: 'CUST007', loanId: 'LF202407', name: 'Suresh Yadav', amount: 600000,  dpd: 20,  risk: 'low',    lastPayment: '2024-05-06', outstanding: 558000  },
  { id: 'NPA004', customerId: 'CUST002', loanId: 'LF202402', name: 'Sneha Patel',  amount: 300000,  dpd: 60,  risk: 'medium', lastPayment: '2024-03-20', outstanding: 241000  },
];

// TAT (Turnaround Time) by day of week (avg days to process)
export const TAT_DATA = {
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  values: [2.1, 1.8, 2.4, 3.1, 2.7, 4.2],
  homeLoans:     [3.2, 2.9, 3.5, 4.0, 3.8, 5.1],
  personalLoans: [1.2, 1.1, 1.4, 1.8, 1.6, 2.3],
  businessLoans: [4.5, 4.2, 4.8, 5.3, 5.0, 6.2],
};

// Branch KPIs
export const BRANCH_KPI = {
  totalDisbursed:      274700000,
  totalApplications:   196,
  approvalRate:        78.6,
  avgTAT:              2.4,
  npaPercent:          3.2,
  disbursedThisMonth:  35100000,
  pendingQueue:        12,
  avgCibil:            712,
};

// Active customer session (simulated login as CUST001)
export const CURRENT_CUSTOMER = 'CUST001';

// State store for runtime mutations (approve/reject etc.)
export const AppState = {
  applications: [...APPLICATIONS],

  getApplicationsByCustomer(customerId) {
    return this.applications.filter(a => a.customerId === customerId);
  },

  getApplicationById(id) {
    return this.applications.find(a => a.id === id);
  },

  updateApplication(id, updates) {
    const idx = this.applications.findIndex(a => a.id === id);
    if (idx !== -1) {
      this.applications[idx] = { ...this.applications[idx], ...updates, updatedOn: new Date().toISOString().split('T')[0] };
    }
    return this.applications[idx];
  },

  getPendingApplications() {
    return this.applications.filter(a => ['pending', 'under-review', 'escalated'].includes(a.status));
  },

  getCustomerById(id) {
    return CUSTOMERS.find(c => c.id === id);
  },

  getOfficerById(id) {
    return OFFICERS.find(o => o.id === id);
  },
};
