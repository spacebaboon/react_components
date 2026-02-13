import { forwardRef } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      label,
      children,
      variant = 'primary',
      size = 'md',
      className,
      disabled,
      style,
      ...rest
    },
    ref,
  ) => {
    const combinedClassName = [
      styles.button,
      styles[variant],
      styles[size],
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        ref={ref}
        className={combinedClassName}
        disabled={disabled}
        aria-disabled={disabled}
        style={style}
        {...rest}
      >
        {children ?? label}
      </button>
    );
  },
);

Button.displayName = 'Button';

export default Button;
