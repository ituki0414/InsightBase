// components/Recommended.tsx - Recommended actions component

'use client';

import { useState } from 'react';
import { Button } from './ui';
import { RecommendedAction } from '@/lib/types';

interface ActionCardProps {
  action: RecommendedAction;
  onApply: (actionId: string) => void;
  className?: string;
}

const ActionCard = ({ action, onApply, className = '' }: ActionCardProps) => {
  const [isApplied, setIsApplied] = useState(false);

  const handleApply = () => {
    setIsApplied(true);
    onApply(action.id);
  };

  return (
    <div className={`bg-white border border-zinc-200 rounded-xl p-5 flex gap-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${className}`}>
      {/* Icon */}
      <div className="flex-shrink-0">
        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-2xl">
          {action.icon}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className="text-base font-semibold text-zinc-900 mb-2">
          {action.title}
        </h3>
        <p className="text-sm text-zinc-600 leading-relaxed mb-3">
          {action.description}
        </p>
        <Button
          size="sm"
          variant={isApplied ? 'secondary' : 'primary'}
          onClick={handleApply}
          disabled={isApplied}
        >
          {isApplied ? '適用済み' : '適用する'}
        </Button>
      </div>
    </div>
  );
};

interface RecommendedProps {
  actions: RecommendedAction[];
  onApply?: (actionId: string) => void;
  className?: string;
}

export const Recommended = ({ actions, onApply = () => {}, className = '' }: RecommendedProps) => {
  return (
    <div className={className}>
      <h2 className="text-lg font-bold text-zinc-900 mb-4">推奨アクション</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {actions.map((action) => (
          <ActionCard
            key={action.id}
            action={action}
            onApply={onApply}
          />
        ))}
      </div>
    </div>
  );
};
