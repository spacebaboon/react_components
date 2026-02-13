import { useState } from 'react';
import Button from './components/Button';
import Input from './components/Input';
import Dropdown from './components/Dropdown';
import Modal from './components/Modal';
import styles from './App.module.css';

function App() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [fruit, setFruit] = useState('');
  const [color, setColor] = useState('Blue');
  const [modalOpen, setModalOpen] = useState(false);
  const [labelledModalOpen, setLabelledModalOpen] = useState(false);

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

      <section className={styles.section}>
        <h2>Input</h2>

        <h3>Text, Email, Number</h3>
        <div className={styles.column}>
          <Input
            label="Full name"
            placeholder="Jane Doe"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            placeholder="jane@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Age"
            type="number"
            placeholder="25"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </div>

        <h3>Validation States</h3>
        <div className={styles.column}>
          <Input
            label="Valid input"
            value="correct@email.com"
            onChange={() => {}}
            isValid={true}
          />
          <Input
            label="Invalid input"
            value="not-an-email"
            onChange={() => {}}
            isValid={false}
            validationMessage="Please enter a valid email address"
          />
          <Input
            label="Neutral (no validation)"
            placeholder="Type something..."
            onChange={() => {}}
          />
        </div>

        <h3>Without Label</h3>
        <div className={styles.column}>
          <Input placeholder="Input without a label prop" onChange={() => {}} />
        </div>
      </section>

      <section className={styles.section}>
        <h2>Dropdown</h2>

        <h3>With Placeholder (no selection)</h3>
        <div className={styles.column}>
          <Dropdown
            options={['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry']}
            selectedOption={fruit}
            onSelect={setFruit}
            placeholder="Pick a fruit..."
          />
          {fruit && <p>Selected: {fruit}</p>}
        </div>

        <h3>Pre-selected Option</h3>
        <div className={styles.column}>
          <Dropdown
            options={['Red', 'Green', 'Blue', 'Yellow', 'Purple']}
            selectedOption={color}
            onSelect={setColor}
          />
          <p>Selected: {color}</p>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Modal</h2>

        <h3>Basic Modal</h3>
        <div className={styles.row}>
          <Button onClick={() => setModalOpen(true)}>Open Modal</Button>
          <Modal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            aria-label="Example modal"
          >
            <h3>Modal Title</h3>
            <p>
              Click the overlay or press Escape to close. Focus is trapped
              inside.
            </p>
            <div className={styles.row}>
              <Button onClick={() => setModalOpen(false)}>Confirm</Button>
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
            </div>
          </Modal>
        </div>

        <h3>With aria-labelledby</h3>
        <div className={styles.row}>
          <Button
            variant="secondary"
            onClick={() => setLabelledModalOpen(true)}
          >
            Open Labelled Modal
          </Button>
          <Modal
            isOpen={labelledModalOpen}
            onClose={() => setLabelledModalOpen(false)}
            aria-labelledby="labelled-modal-heading"
          >
            <h3 id="labelled-modal-heading">Accessible Heading</h3>
            <p>
              This modal uses aria-labelledby to reference the heading above.
              Screen readers announce the heading when the modal opens.
            </p>
            <Button onClick={() => setLabelledModalOpen(false)}>Close</Button>
          </Modal>
        </div>
      </section>
    </div>
  );
}

export default App;
