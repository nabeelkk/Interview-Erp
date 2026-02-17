import dayjs from 'dayjs';

export const formatDate = (date, format = 'MMMM D, YYYY') => {
  return dayjs(date).format(format);
};

export const formatDateTime = (date) => {
  return dayjs(date).format('MMM D, YYYY h:mm A');
};

export const calculatePercentage = (score, maxScore) => {
  if (!maxScore) return 0;
  return ((score / maxScore) * 100).toFixed(2);
};

export const getStatusColor = (status) => {
  const colors = {
    'Pending': 'warning',
    'In Progress': 'info',
    'Completed': 'success',
    'Cancelled': 'error',
    'Interviewed': 'info',
    'Selected': 'success',
    'Rejected': 'error',
  };
  return colors[status] || 'default';
};

export const getRecommendationColor = (recommendation) => {
  const colors = {
    'Strongly Recommended': 'success',
    'Recommended': 'info',
    'Maybe': 'warning',
    'Not Recommended': 'error',
    'Pending': 'default',
  };
  return colors[recommendation] || 'default';
};

export const getDifficultyColor = (difficulty) => {
  const colors = {
    'Easy': 'success',
    'Medium': 'warning',
    'Hard': 'error',
  };
  return colors[difficulty] || 'default';
};

export const getPerformanceLevel = (percentage) => {
  if (percentage >= 90) return { label: 'Excellent', color: 'success' };
  if (percentage >= 75) return { label: 'Good', color: 'info' };
  if (percentage >= 60) return { label: 'Average', color: 'warning' };
  return { label: 'Below Average', color: 'error' };
};

export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPhone = (phone) => {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone);
};

export const generateRandomColor = () => {
  const colors = [
    '#0ea5e9', '#a855f7', '#10b981', '#f59e0b', '#ef4444',
    '#06b6d4', '#8b5cf6', '#14b8a6', '#f97316', '#ec4899',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export const sortByKey = (array, key, order = 'asc') => {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    
    if (order === 'asc') {
      return aVal > bVal ? 1 : -1;
    }
    return aVal < bVal ? 1 : -1;
  });
};

export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) {
      result[group] = [];
    }
    result[group].push(item);
    return result;
  }, {});
};

export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => row[header]).join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  window.URL.revokeObjectURL(url);
};

export const printComponent = (elementId) => {
  const printContent = document.getElementById(elementId);
  const windowPrint = window.open('', '', 'width=900,height=650');
  windowPrint.document.write(`
    <html>
      <head>
        <title>Print</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          .header { text-align: center; margin-bottom: 30px; }
          .footer { margin-top: 30px; font-size: 12px; color: #666; }
          @media print {
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        ${printContent.innerHTML}
      </body>
    </html>
  `);
  windowPrint.document.close();
  windowPrint.focus();
  setTimeout(() => {
    windowPrint.print();
    windowPrint.close();
  }, 250);
};

export default {
  formatDate,
  formatDateTime,
  calculatePercentage,
  getStatusColor,
  getRecommendationColor,
  getDifficultyColor,
  getPerformanceLevel,
  truncateText,
  isValidEmail,
  isValidPhone,
  generateRandomColor,
  sortByKey,
  groupBy,
  exportToCSV,
  printComponent,
};