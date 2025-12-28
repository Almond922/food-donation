'use client';

import Button from './Button';

export default function EmptyState({ 
  icon = '📭', 
  title = 'No data found', 
  description = 'There are no items to display.',
  actionLabel = null,
  onAction = null 
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <span className="text-6xl mb-4">{icon}</span>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-500 text-center max-w-sm mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
