import { useCallback, useRef, useState } from 'react';
import useClickOutside from '../hooks/useClickOutside';
import styles from './Dropdown.module.css';

interface DropdownProps {
  options: string[];
  selectedOption: string;
  onSelect: (option: string) => void;
  placeholder?: string;
}

function Dropdown({
  options,
  selectedOption,
  onSelect,
  placeholder,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const close = useCallback(() => {
    setIsOpen(false);
    setFocusedIndex(-1);
  }, []);

  useClickOutside(containerRef, close);

  function toggle() {
    if (isOpen) {
      close();
    } else {
      setIsOpen(true);
      setFocusedIndex(-1);
    }
  }

  function selectOption(option: string) {
    onSelect(option);
    close();
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    switch (event.key) {
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          setFocusedIndex(-1);
        } else if (focusedIndex >= 0) {
          selectOption(options[focusedIndex]);
        }
        break;
      }
      case 'Escape': {
        event.preventDefault();
        close();
        break;
      }
      case 'ArrowDown': {
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          setFocusedIndex(0);
        } else {
          setFocusedIndex((prev) =>
            prev < options.length - 1 ? prev + 1 : 0,
          );
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (isOpen) {
          setFocusedIndex((prev) =>
            prev > 0 ? prev - 1 : options.length - 1,
          );
        }
        break;
      }
    }
  }

  return (
    <div
      ref={containerRef}
      className={styles.dropdown}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        className={styles.trigger}
        onClick={toggle}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className={styles.triggerLabel}>
          {selectedOption || placeholder}
        </span>
        <span aria-hidden="true" className={styles.chevron}>
          &#9662;
        </span>
      </button>

      {isOpen && (
        <ul ref={listRef} role="listbox" className={styles.optionsList}>
          {options.map((option, index) => (
            <li
              key={option}
              role="option"
              aria-selected={option === selectedOption}
              data-focused={index === focusedIndex ? 'true' : undefined}
              className={[
                styles.option,
                option === selectedOption ? styles.optionSelected : '',
                index === focusedIndex ? styles.optionFocused : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => selectOption(option)}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Dropdown;
