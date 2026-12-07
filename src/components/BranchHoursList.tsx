import React from 'react';
import { formatBranchHoursGroups } from '../utils/filters';

interface BranchHoursListProps {
  hours: string;
}

export const BranchHoursList: React.FC<BranchHoursListProps> = ({ hours }) => {
  const groups = formatBranchHoursGroups(hours);

  return (
    <div className="space-y-2 leading-snug">
      {groups.map((group, idx) => {
        const isSanitaryOnly =
          !group.heading &&
          group.lines.length === 1 &&
          /санитарн|санітарн/i.test(group.lines[0]);
        return (
          <div key={idx} className="space-y-0.5">
            {group.heading && (
              <div className="text-xs text-muted">{group.heading}</div>
            )}
            {group.lines.map((line, lineIdx) => (
              <div
                key={lineIdx}
                className={isSanitaryOnly ? 'text-xs text-muted' : 'text-sm text-ink'}
              >
                {line}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};
