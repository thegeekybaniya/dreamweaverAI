import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';

const iconButtonVariants = cva(
  'inline-flex items-center justify-center rounded-md transition-theme focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-dreamweaver-elements-button-primary-background text-dreamweaver-elements-button-primary-text hover:bg-dreamweaver-elements-button-primary-backgroundHover',
        secondary: 'bg-dreamweaver-elements-button-secondary-background text-dreamweaver-elements-button-secondary-text hover:bg-dreamweaver-elements-button-secondary-backgroundHover',
        ghost: 'text-dreamweaver-elements-textSecondary hover:bg-dreamweaver-elements-background-depth-2 hover:text-dreamweaver-elements-textPrimary',
        outline: 'border border-dreamweaver-elements-borderColor bg-transparent hover:bg-dreamweaver-elements-background-depth-2',
      },
      size: {
        sm: 'h-8 w-8',
        md: 'h-9 w-9',
        lg: 'h-10 w-10',
        xl: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'ghost',
      size: 'md',
    },
  }
);

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {
  icon?: string;
  loading?: boolean;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant, size, icon, loading, disabled, children, ...props }, ref) => {
    return (
      <button
        className={clsx(iconButtonVariants({ variant, size }), className)}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : icon ? (
          <div className={clsx('text-current', icon)} />
        ) : (
          children
        )}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';
