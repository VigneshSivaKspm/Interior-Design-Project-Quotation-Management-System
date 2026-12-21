import React from 'react';
import { cn } from '@/utils/formatters';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const variants: Record<string, string> = {
    primary: 'bg-brand-primary text-white dark:text-[#191715] hover:bg-brand-primary-dark shadow-sm',
    secondary: 'bg-brand-surface-alt text-brand-text hover:opacity-90 border border-brand-border',
    outline: 'bg-transparent border border-brand-border text-brand-text hover:bg-brand-surface-alt',
    ghost: 'bg-transparent text-brand-text hover:bg-brand-surface-alt',
    danger: 'bg-brand-danger text-white hover:opacity-90',
    accent: 'bg-brand-accent text-white hover:opacity-90 shadow-sm',
  };
  const sizes: Record<string, string> = {
    sm: 'px-2.5 py-1.5 text-xs gap-1.5',
    md: 'px-3.5 py-2 text-sm gap-2',
    lg: 'px-5 py-2.5 text-sm font-medium gap-2',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => (
  <div className={cn('bg-brand-surface border border-brand-border rounded-xl shadow-soft', className)}>
    {children}
  </div>
);

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input
    className={cn(
      'w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-accent focus:outline-none',
      className,
    )}
    {...props}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className, children, ...props }) => (
  <select
    className={cn(
      'w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-sm text-brand-text focus:border-brand-accent focus:outline-none',
      className,
    )}
    {...props}
  >
    {children}
  </select>
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className, ...props }) => (
  <textarea
    className={cn(
      'w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-accent focus:outline-none',
      className,
    )}
    {...props}
  />
);

export const FieldLabel: React.FC<{ children: React.ReactNode; required?: boolean }> = ({ children, required }) => (
  <label className="block text-xs font-medium text-brand-muted mb-1">
    {children}
    {required && <span className="text-brand-danger ml-0.5">*</span>}
  </label>
);

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({ status, className }) => {
  const s = status.toLowerCase();
  let tone = 'bg-brand-surface-alt text-brand-text border-brand-border';
  if (
    s.includes('approved') ||
    s.includes('completed') ||
    s.includes('accepted') ||
    s === 'paid' ||
    s === 'active' ||
    s === 'verified' ||
    s === 'posted' ||
    s === 'closed' ||
    s === 'matched' ||
    s === 'handed over' ||
    s === 'converted' ||
    s === 'fully received' ||
    s === 'confirmed'
  ) {
    tone = 'bg-[#3D795B]/12 text-[#2E6248] dark:text-[#7FD1A6] border-[#3D795B]/30';
  } else if (
    s.includes('pending') ||
    s.includes('review') ||
    s.includes('progress') ||
    s.includes('partial') ||
    s.includes('scheduled') ||
    s.includes('revision') ||
    s.includes('negotiation') ||
    s.includes('production') ||
    s.includes('issued') ||
    s.includes('expiring') ||
    s.includes('low stock')
  ) {
    tone = 'bg-[#B7791F]/12 text-[#8F5E15] dark:text-[#F0BA63] border-[#B7791F]/30';
  } else if (
    s.includes('overdue') ||
    s.includes('rejected') ||
    s.includes('lost') ||
    s.includes('expired') ||
    s.includes('critical') ||
    s.includes('high') ||
    s.includes('blocked') ||
    s.includes('exception') ||
    s.includes('cancelled') ||
    s === 'unpaid'
  ) {
    tone = 'bg-[#B54747]/12 text-[#913636] dark:text-[#F08A8A] border-[#B54747]/30';
  } else if (s.includes('new') || s.includes('draft') || s.includes('planning') || s.includes('presented')) {
    tone = 'bg-[#527A94]/12 text-[#3B5B70] dark:text-[#8FBEDB] border-[#527A94]/30';
  }
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap',
        tone,
        className,
      )}
    >
      {status}
    </span>
  );
};

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
    <div>
      <h1 className="text-xl sm:text-2xl font-bold font-heading text-brand-text tracking-tight">{title}</h1>
      {subtitle && <p className="text-xs sm:text-sm text-brand-muted mt-0.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const KpiCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: React.ReactNode;
  accent?: 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  onClick?: () => void;
}> = ({ label, value, sublabel, icon, accent = 'primary', onClick }) => {
  const accentBar: Record<string, string> = {
    primary: 'bg-brand-primary',
    accent: 'bg-brand-accent',
    success: 'bg-brand-success',
    warning: 'bg-brand-warning',
    danger: 'bg-brand-danger',
    info: 'bg-brand-info',
  };
  return (
    <div
      onClick={onClick}
      className={cn(
        'relative overflow-hidden bg-brand-surface border border-brand-border rounded-xl p-4 shadow-soft transition-all',
        onClick && 'cursor-pointer hover:border-brand-accent hover:shadow-card',
      )}
    >
      <div className={cn('absolute top-0 left-0 right-0 h-0.5', accentBar[accent])} />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-brand-muted truncate">{label}</p>
          <p className="text-xl sm:text-2xl font-bold font-heading text-brand-text mt-1 tabular-nums truncate">
            {value}
          </p>
          {sublabel && <p className="text-[11px] text-brand-muted mt-1 truncate">{sublabel}</p>}
        </div>
        {icon && (
          <div className="p-2 rounded-lg bg-brand-surface-alt text-brand-primary shrink-0">{icon}</div>
        )}
      </div>
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'max-w-2xl', children, footer }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]">
      <div
        className={cn(
          'w-full bg-brand-surface border border-brand-border rounded-2xl shadow-elevated overflow-hidden flex flex-col max-h-[90vh]',
          maxWidth,
        )}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-brand-border bg-brand-surface-alt/40">
          <div>
            <h2 className="text-base font-bold font-heading text-brand-text">{title}</h2>
            {subtitle && <p className="text-xs text-brand-muted mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="text-brand-muted hover:text-brand-text text-xl leading-none px-1"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-5 py-3 border-t border-brand-border bg-brand-surface-alt/30 flex items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{ title: string; description: string; action?: React.ReactNode }> = ({
  title,
  description,
  action,
}) => (
  <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
    <p className="text-base font-semibold text-brand-text">{title}</p>
    <p className="text-sm text-brand-muted mt-1 max-w-md">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
