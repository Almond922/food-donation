'use client';

const statusColors = {
  // Listing Status
  'Available': 'bg-green-100 text-green-700 border-green-200',
  'Reserved': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  'Picked Up': 'bg-blue-100 text-blue-700 border-blue-200',
  'Expired': 'bg-red-100 text-red-700 border-red-200',
  'Cancelled': 'bg-gray-100 text-gray-700 border-gray-200',
  
  // Request Status
  'Pending': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  'Approved': 'bg-green-100 text-green-700 border-green-200',
  'Rejected': 'bg-red-100 text-red-700 border-red-200',
  'Completed': 'bg-blue-100 text-blue-700 border-blue-200',
  
  // Assignment Status
  'Assigned': 'bg-purple-100 text-purple-700 border-purple-200',
  'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
  'Delivered': 'bg-green-100 text-green-700 border-green-200',
  'Failed': 'bg-red-100 text-red-700 border-red-200',
  
  // Role colors
  'Donor': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Recipient': 'bg-sky-100 text-sky-700 border-sky-200',
  'Volunteer': 'bg-orange-100 text-orange-700 border-orange-200',
  'Admin': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  
  // Default
  'default': 'bg-gray-100 text-gray-700 border-gray-200',
};

const statusIcons = {
  'Available': '✓',
  'Reserved': '⏳',
  'Picked Up': '📦',
  'Expired': '⚠',
  'Cancelled': '✕',
  'Pending': '⏳',
  'Approved': '✓',
  'Rejected': '✕',
  'Completed': '✓',
  'Assigned': '👤',
  'In Progress': '🔄',
  'Delivered': '✓',
  'Failed': '✕',
  'Donor': '🎁',
  'Recipient': '🙏',
  'Volunteer': '🚚',
  'Admin': '👑',
};

export default function StatusBadge({ status, showIcon = true, size = 'sm' }) {
  const colorClass = statusColors[status] || statusColors.default;
  const icon = statusIcons[status];
  
  const sizeClasses = {
    xs: 'text-xs px-2 py-0.5',
    sm: 'text-xs px-2.5 py-1',
    md: 'text-sm px-3 py-1.5',
  };

  return (
    <span className={`inline-flex items-center gap-1 font-medium rounded-full border ${colorClass} ${sizeClasses[size]}`}>
      {showIcon && icon && <span className="text-xs">{icon}</span>}
      {status}
    </span>
  );
}
