import React from 'react';
import { Sparkles } from 'lucide-react';
import Button from './Button';

const EmptyState = ({
  title = 'No records found',
  description = 'Try adjusting your search filters or create a new entry.',
  actionText,
  onAction,
  icon: Icon = Sparkles,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-10 glass rounded-2xl border border-dashed border-amber-400/25">
      <div className="p-4 bg-amber-400/10 rounded-full text-amber-300 mb-4 ring-8 ring-emerald-950/50 border border-amber-400/20">
        <Icon size={30} />
      </div>
      <h3 className="text-lg font-display font-bold text-ivory-100 mb-1">{title}</h3>
      <p className="text-sm text-emerald-200/75 max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <Button onClick={onAction} size="sm">
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
