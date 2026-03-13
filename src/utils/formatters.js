export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const formatPhoneNumber = (phone) => {
  if (!phone) return '';
  // Simple formatting - you can customize as needed
  return phone.replace(/(\d{5})(\d{5})/, '$1-$2');
};