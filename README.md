# UI Component Library

A React + TypeScript component library built as a senior frontend engineer take-home challenge. Includes Button, Input, Dropdown, and Modal components with full accessibility support and comprehensive test coverage.

## Getting Started

```bash
npm install
npm run dev         # Start the dev server with showcase page
npm test            # Run tests once
npm run test:watch  # Run tests in watch mode
npm run lint        # Lint with ESLint
npm run format      # Format with Prettier
npm run build       # Production build
```

## Components

### Button

```tsx
import Button from './components/Button';

<Button variant="primary" size="md" onClick={handleClick}>
  Save Changes
</Button>

<Button variant="danger" size="sm" disabled>
  Delete
</Button>
```

**Props:** Extends `ButtonHTMLAttributes<HTMLButtonElement>` with `label?: string`, `variant?: 'primary' | 'secondary' | 'danger'`, `size?: 'sm' | 'md' | 'lg'`.

### Input

```tsx
import Input from './components/Input';

<Input
  label="Email"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  isValid={false}
  validationMessage="Please enter a valid email"
/>
```

**Props:** Extends `InputHTMLAttributes<HTMLInputElement>` with `label?: string`, `isValid?: boolean`, `validationMessage?: string`.

### Dropdown

```tsx
import Dropdown from './components/Dropdown';

<Dropdown
  options={['Apple', 'Banana', 'Cherry']}
  selectedOption={selected}
  onSelect={setSelected}
  placeholder="Pick a fruit..."
/>
```

**Props:** `options: string[]`, `selectedOption: string`, `onSelect: (option: string) => void`, `placeholder?: string`.

### Modal

```tsx
import Modal from './components/Modal';

<Modal isOpen={isOpen} onClose={() => setIsOpen(false)} aria-label="Confirm">
  <h2>Are you sure?</h2>
  <button onClick={() => setIsOpen(false)}>Yes</button>
</Modal>
```

**Props:** `isOpen: boolean`, `onClose: () => void`, `children: ReactNode`, `aria-label?: string`, `aria-labelledby?: string`.

## Accessibility

All components meet WCAG 2.1 AA keyboard and screen reader requirements:

- **Button** sets `aria-disabled` alongside the native `disabled` attribute. Focus ring is visible on all variants via a double-ring outline.
- **Input** uses `aria-invalid` for validation state and `aria-describedby` linking the input to its validation message.
- **Dropdown** implements the ARIA listbox pattern with `role="listbox"`, `role="option"`, `aria-expanded`, `aria-selected`, and full keyboard navigation (Arrow keys, Enter, Space, Escape).
- **Modal** renders via portal with `role="dialog"`, `aria-modal="true"`, focus trapping (Tab cycles within the modal), and focus restoration on close.

## Testing

48 tests across 4 components covering rendering, user interaction, accessibility attributes, keyboard navigation, ref forwarding, and prop spreading. Tests were written first (TDD) and the implementation was built to satisfy them.

```
 PASS  src/components/Button.test.tsx    (12 tests)
 PASS  src/components/Input.test.tsx     (12 tests)
 PASS  src/components/Dropdown.test.tsx  (13 tests)
 PASS  src/components/Modal.test.tsx     (11 tests)
```


# Developer log

## Development process

I used Claude Code (CC) Opus 4.6 as an agentic coding assistant, in order to accelerate the development process, with a strong human-in-the-loop approach. This is typical of how I work these days. I began with detailed prompts in planning mode to create a work plan markdown document with a sequence of detailed steps, instructing CC to ask me further questions where there is ambiguity before creating the document. When this had been fully reviewed against the assignment spec, I executed the plan, step by step.
I chose a TDD approach, as I find this gives me cleaner, YAGNI style code, as the tests come from the requirements, and the code is complete when the tests are all satisfied. The plan document instructs CC to follow this approach, and confirm that the tests fail first, before passing when implemented, to avoid false positives.
For an assignment of this size, I chose not to use Storybook, but to render variants of each component into the App.tsx as a showcase component, so the visuals and functionality can be seen and tested by consumers of the component library.
After the code of each step had been written, I reviewed the code and checked the components rendered on the showcase screen, giving additional prompts to fine tune the results, or making these changes myself. 
When I have verified the step, I commit this and move onto the next step.


## Claude environment

I run CC in a Docker container for security, to allow me to use the mode which does not need manual approval for all new actions, while keeping my machine safe from the agent accidentally deleting or changing files outside of this sandbox. I have a Github Docker config repository which contains the files needed to create this Docker container, which installs CC and other agentic code assistants, Codex and Gemini. As well, the MCP servers for PlayWright and Chrome Dev Tools are installed. PlayWright allows the agents to interact with an in-memory browser to confirm the behaviour, take screenshots, and perform image processing to verify the appearance; and Chrome Dev Tools allows performance to be checked.
https://github.com/spacebaboon/docker_coding_agents


## Architecture Decisions

Vite for the build toolchain and Vitest for testing - both are fast and modern. React Testing Library is still the best choice for its user-centric approach. Along with User Event, it encourages good semantic markup and ARIA usage, and focuses on the behaviour not the implementation.

I chose CSS Modules over other runtime CSS-in-JS approaches like Emotion and styled-components, for zero-runtime scoped styling with CSS custom properties for theming. The ecosystem is moving away from runtime solutions due to Server Components incompatibility and performance overhead. CSS Modules is a good fit for a distributable library with zero consumer dependencies. Tailwind is another popular library, that I have experience with, but that seemed a bad fit here, as it would also require consumers to use Tailwind.

`forwardRef` + `...rest` spreading on all components allows composability, letting consumers pass any native HTML attribute. React 19 makes `forwardRef` optional, but using it keeps the pattern familiar and explicit, and easier to adapt if React 18 is required.

A flat component file structure seemed fine for a library of this size. Directories would be introduced when components grow to have sub-components.

No barrel exports. Components are imported directly by path. A published library would use the package.json `exports` field for subpath exports.

`sideEffects: ["*.css"]` in the package.json enables aggressive tree-shaking while preserving CSS imports.
