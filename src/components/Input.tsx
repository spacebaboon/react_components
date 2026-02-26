import { forwardRef, useId, memo } from 'react';
import styles from './Input.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  isValid?: boolean;
  validationMessage?: string;
}

// Props interface for Input component

const Input = memo(
  forwardRef<HTMLInputElement, InputProps>(
    ({ label, isValid, validationMessage, className, ...rest }, ref) => {
      const generatedId = useId();
      const inputId = rest.id ?? generatedId;
      const messageId = `${inputId}-message`;

      const validationClass =
        isValid === true
          ? styles.valid
          : isValid === false
            ? styles.invalid
            : undefined;

      const inputClassName = [styles.input, validationClass, className]
        .filter(Boolean)
        .join(' ');

      const showMessage = isValid === false && validationMessage;

      return (
        <div className={styles.wrapper}>
          {label && (
            <label htmlFor={inputId} className={styles.label}>
              {label}
            </label>
          )}
          <input
            ref={ref}
            id={inputId}
            className={inputClassName}
            {...(isValid !== undefined && {
              'aria-invalid': isValid === false,
            })}
            {...(showMessage && { 'aria-describedby': messageId })}
            {...rest}
          />
          {showMessage && (
            <p id={messageId} className={styles.validationMessage}>
              {validationMessage}
            </p>
          )}
        </div>
      );
    },
  ),
);

Input.displayName = 'Input';

export default Input;
