export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export const getStatusColor = (status) => {
  switch(status) {
    case 'PAID': return '#10b981';
    case 'PARTIAL': return '#f59e0b';
    case 'PENDING': return '#ef4444';
    case 'OVERDUE': return '#7f1d1d';
    default: return '#64748b';
  }
};

export const getStatusBgColor = (status) => {
  switch(status) {
    case 'PAID': return '#d1fae5';
    case 'PARTIAL': return '#fef3c7';
    case 'PENDING': return '#fee2e2';
    case 'OVERDUE': return '#fee2e2';
    default: return '#f1f5f9';
  }
};

export const getPaymentModeIcon = (mode) => {
  switch(mode) {
    case 'CASH': return '💰';
    case 'CHEQUE': return '📝';
    case 'ONLINE': return '🌐';
    case 'CARD': return '💳';
    case 'DD': return '📄';
    default: return '💵';
  }
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const calculateDueDays = (dueDate) => {
  const today = new Date();
  const due = new Date(dueDate);
  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return { days: Math.abs(diffDays), status: 'overdue' };
  } else if (diffDays === 0) {
    return { days: 0, status: 'due-today' };
  } else {
    return { days: diffDays, status: 'upcoming' };
  }
};

export const generateAcademicYears = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let i = 0; i < 5; i++) {
    const start = currentYear + i;
    const end = start + 1;
    years.push(`${start}-${end}`);
  }
  return years;
};

export const months = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'
];

export const paymentTerms = [
  { value: 'TERM1', label: 'Term 1' },
  { value: 'TERM2', label: 'Term 2' },
  { value: 'TERM3', label: 'Term 3' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'QUARTERLY', label: 'Quarterly' },
  { value: 'HALFYEARLY', label: 'Half Yearly' },
  { value: 'YEARLY', label: 'Yearly' }
];