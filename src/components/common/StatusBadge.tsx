import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
  showDot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md', showDot = false }) => {
  const norm = status?.trim() || '';

  // Restrained industrial status badge mapping matching the 15-screen UI reference board
  let bg = 'bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]';
  let dotColor = 'bg-[#71717A]';

  if (['OK', 'Running', 'Paid', 'Released', 'Received', 'Active', 'Approved', 'Pass', 'Completed', 'Connected'].includes(norm)) {
    // Restrained Olive
    bg = 'bg-[#EDF5ED] text-[#2D5A27] border-[#D0E2CE]';
    dotColor = 'bg-[#3B6D36]';
  } else if (['Low Stock', 'Pending', 'Maintenance', 'Hold', 'Quarantined', 'Partially Paid', 'Configured', 'Chnageover', 'Changeover'].includes(norm)) {
    // Restrained Warm Amber / Ochre
    bg = 'bg-[#FFF7E8] text-[#8C5E14] border-[#F6E3B8]';
    dotColor = 'bg-[#B45309]';
  } else if (['Breakdown', 'Overdue', 'Rejected', 'Inactive', 'Failed', 'Cancelled', 'Reorder', 'Reorder now', 'Not Configured', 'Disabled'].includes(norm)) {
    // Restrained Rust / Brick Red
    bg = 'bg-[#FDF0ED] text-[#9E3624] border-[#F4CCC4]';
    dotColor = 'bg-[#B91C1C]';
  } else if (['In Progress', 'Planned', 'In Transit', 'Dispatched', 'Packed', 'Confirmed', 'Quality Check'].includes(norm)) {
    // Restrained Slate / Steel
    bg = 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]';
    dotColor = 'bg-[#475569]';
  } else if (['Idle', 'Draft', 'Open'].includes(norm)) {
    // Neutral Gray
    bg = 'bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]';
    dotColor = 'bg-[#71717A]';
  }

  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs font-medium';

  return (
    <span className={`inline-flex items-center gap-1.5 justify-center rounded-full border whitespace-nowrap ${bg} ${sizeClass}`}>
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />}
      <span>{norm}</span>
    </span>
  );
};
