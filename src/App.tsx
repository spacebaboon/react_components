import { useState } from 'react';
import Button from './components/Button';
import styles from './App.module.css';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className={styles.app}>
      <h1>UI Component Library</h1>

      <section className={styles.section}>
        <h2>Button</h2>

        <h3>Variants x Sizes</h3>
        <div className={styles.grid}>
          {(['primary', 'secondary', 'danger'] as const).map((variant) =>
            (['sm', 'md', 'lg'] as const).map((size) => (
              <Button key={`${variant}-${size}`} variant={variant} size={size}>
                {variant} {size}
              </Button>
            )),
          )}
        </div>

        <h3>Disabled</h3>
        <div className={styles.row}>
          <Button variant="primary" disabled>
            Primary
          </Button>
          <Button variant="secondary" disabled>
            Secondary
          </Button>
          <Button variant="danger" disabled>
            Danger
          </Button>
        </div>

        <h3>With Children (composability)</h3>
        <div className={styles.row}>
          <Button variant="primary">
            <span aria-hidden="true">&#10003;</span> Confirm
          </Button>
          <Button variant="secondary">
            Learn more <span aria-hidden="true">&rarr;</span>
          </Button>
        </div>

        <h3>Click Counter</h3>
        <div className={styles.row}>
          <Button onClick={() => setCount((c) => c + 1)}>
            Clicked {count} {count === 1 ? 'time' : 'times'}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setCount(0)}>
            Reset
          </Button>
        </div>
      </section>
    </div>
  );
}

export default App;
