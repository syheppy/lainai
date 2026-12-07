import React from 'react';

/**
 * Shared Top Navigation Bar for Secondary Views
 */
export const SecondaryHeaderBar: React.FC<{
  subtitle: string;
  onBack: () => void;
  rightBadge?: React.ReactNode;
}> = ({ rightBadge }) => {
  if (!rightBadge) return null;
  return <div className="flex items-center justify-end pt-0.5">{rightBadge}</div>;
};
