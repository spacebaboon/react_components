# UI Component Library — Implementation Plan

## Overview

Build a React + TypeScript UI component library. The library includes Button, Input, Dropdown, and Modal components. The work is driven by TDD using Vitest + React Testing Library, with a sensible commit sequence.

## Key Principles

- **TDD**: Write tests FIRST for each component, then implement to make them pass.
- **Accessibility**: Every component must have correct ARIA attributes and keyboard support.
- **TypeScript rigour**: Extend native HTML element props, use discriminated unions for variants, no `any`.
- **Composability**: Use `children`, `forwardRef`, and `...rest` prop spreading on all components.
- **CSS Modules**: Use `.module.css` files with CSS custom properties for theming. No runtime CSS-in-JS.
- **No barrel exports**: Components are imported directly by path. A production library would use package.json `exports` field for subpath exports.
- **Commit discipline**: Each major step below is one commit. Complete substeps, e.g. 3.1 before committing. Write the commit message shown. 

## Project Structure

```
ui-component-library/
├── src/
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── Button.module.css
│   │   ├── Button.test.tsx
│   │   ├── Input.tsx
│   │   ├── Input.module.css
│   │   ├── Input.test.tsx
│   │   ├── Dropdown.tsx
│   │   ├── Dropdown.module.css
│   │   ├── Dropdown.test.tsx
│   │   ├── Modal.tsx
│   │   ├── Modal.module.css
│   │   └── Modal.test.tsx
│   ├── hooks/
│   │   ├── useClickOutside.ts
│   │   └── useFocusTrap.ts
│   ├── App.tsx              # Demo/showcase page
│   ├── App.module.css
│   ├── main.tsx
│   └── setupTests.ts        # Vitest + RTL setup
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── .gitignore
├── .prettierrc
├── README.md
└── eslint.config.js
```

---

## Step 1 — Project Scaffold

**Commit:** `chore: scaffold project with Vite, React, TypeScript, Vitest`

1. Initialise with Vite React-TS template: `npm create vite@latest . -- --template react-ts`
2. Install dev dependencies:
   ```
   npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom eslint @eslint/js typescript-eslint eslint-plugin-react-hooks eslint-plugin-react-refresh prettier eslint-config-prettier
   ```
3. Create `.gitignore`:
   ```
   node_modules
   dist
   .vite
   *.local
   ```
4. Create `eslint.config.js` using the flat config format (ESLint 9+):
   - Extend `@eslint/js` recommended, `typescript-eslint` strict config, and `react-hooks` plugin.
   - Include `eslint-config-prettier` to disable rules that conflict with Prettier.
   - Set `parserOptions.project` to `tsconfig.json`.
5. Create `.prettierrc`:
   ```json
   {
     "semi": true,
     "singleQuote": true,
     "trailingComma": "all",
     "printWidth": 80,
     "tabWidth": 2
   }
   ```
6. Add lint and format scripts to `package.json`:
   ```json
   "scripts": {
     "lint": "eslint src",
     "format": "prettier --write src",
     "format:check": "prettier --check src"
   }
   ```
7. Configure `vite.config.ts`:
   ```ts
   /// <reference types="vitest" />
   import { defineConfig } from 'vite';
   import react from '@vitejs/plugin-react';

   export default defineConfig({
     plugins: [react()],
     test: {
       globals: true,
       environment: 'jsdom',
       setupFiles: './src/setupTests.ts',
       css: true,
     },
   });
   ```
8. Create `src/setupTests.ts`:
   ```ts
   import '@testing-library/jest-dom';
   ```
9. Update `tsconfig.json` `compilerOptions` to include `"types": ["vitest/globals"]`.
10. Add to `package.json`:
   ```json
   "sideEffects": ["*.css"]
   ```
   This tells bundlers that all files are safe to tree-shake except CSS files, which must always be kept because they have side effects (injecting styles on import).
11. Create the folder structure above.
12. Verify setup: `npm run dev` works, `npx vitest run` exits cleanly with no tests, `npm run lint` and `npm run format:check` pass.

---

## Step 2 — Button Tests

**Commit:** `test: add Button component tests`

Create `src/components/Button.test.tsx`. Test cases:

```
describe('Button', () => {
  - renders with the provided label text
  - renders children when provided (children take priority over label)
  - calls onClick handler when clicked
  - does NOT call onClick when disabled
  - applies the "primary" variant class by default
  - applies the "secondary" variant class when variant="secondary"
  - applies the "danger" variant class when variant="danger"
  - applies the correct size class: "sm", "md" (default), "lg"
  - applies disabled attribute and aria-disabled when disabled prop is true
  - merges custom style object onto the button element
  - forwards ref to the underlying button element
  - spreads additional HTML button attributes (e.g. type="submit", aria-label)
})
```

**Props interface to test against:**

```ts
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}
```

> Note: The challenge spec defines `label (string)` as the button text. We also support `children` for composability (e.g. icons, spinners). When both are provided, `children` takes priority. The spec's `style (object)` is already covered by extending `ButtonHTMLAttributes`. We add `variant` and `size` as the idiomatic way to handle "different styles and sizes".

These tests should fail (red) because Button.tsx does not exist yet.

---

## Step 3 — Button Implementation

**Commit:** `feat: implement Button component`

Create `src/components/Button.tsx`:

- Use `React.forwardRef<HTMLButtonElement, ButtonProps>`.
- Destructure `label`, `children`, `variant = 'primary'`, `size = 'md'`, `className`, `disabled`, `style`, `...rest`.
- Render `children ?? label` as button content.
- Apply CSS module classes: `styles.button`, `styles[variant]`, `styles[size]`.
- Spread `...rest` onto the `<button>` element.
- Set `aria-disabled={disabled}` alongside the native `disabled` attribute.

Create `src/components/Button.module.css`:

- Define CSS custom properties: `--btn-bg`, `--btn-color`, `--btn-border`, `--btn-padding`, `--btn-font-size`.
- `.button` — base styles (border-radius, font-family, cursor, transition for background/box-shadow).
- `.primary` — solid brand colour background, white text.
- `.secondary` — outlined/transparent background, brand colour border and text.
- `.danger` — red tones.
- `.sm`, `.md`, `.lg` — padding and font-size scales.
- `.button:hover` — subtle background shift.
- `.button:active` — slight scale or darker shade.
- `.button:disabled` — reduced opacity, `cursor: not-allowed`, no hover effect.

Run tests — all should pass (green).

Update `src/App.tsx` to display Button variations:

- All variants × all sizes: primary/secondary/danger in sm/md/lg (9 buttons in a grid).
- A disabled button for each variant.
- A button using `children` with an inline icon (e.g. a simple SVG arrow or ✓ character + text) to demonstrate composability.
- An interactive example: a button wired to a click counter displayed next to it.

Style `src/App.module.css` with a basic showcase layout: page title, section headings, rows of components with labels. Keep it simple — this will grow as components are added.

---

## Step 4 — Input Tests

**Commit:** `test: add Input component tests`

Create `src/components/Input.test.tsx`. Test cases:

```
describe('Input', () => {
  - renders an input element with the correct type attribute
  - renders with placeholder text
  - displays the provided value
  - calls onChange with the event when user types into the input
  - applies valid styling when isValid={true} (aria-invalid="false", valid CSS class)
  - applies invalid styling when isValid={false} (aria-invalid="true", invalid CSS class)
  - does not apply validation styling when isValid is undefined
  - renders a validation message when isValid={false} and validationMessage is provided
  - does not render validation message when isValid is true or undefined
  - renders an associated label when label prop is provided
  - forwards ref to the underlying input element
  - spreads additional HTML input attributes
})
```

**Props interface to test against:**

```ts
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  isValid?: boolean;
  validationMessage?: string;
}
```

> Note: We extend `InputHTMLAttributes` directly, keeping the native `onChange` signature (`ChangeEvent`). This avoids surprising consumers who expect standard React patterns and preserves access to the full event object. We add `validationMessage` to complement `isValid` — a red border with no explanation is poor UX.

---

## Step 5 — Input Implementation

**Commit:** `feat: implement Input component`

Create `src/components/Input.tsx`:

- `forwardRef<HTMLInputElement, InputProps>`.
- Generate a stable `id` with `useId()` for label association.
- Conditionally render `<label htmlFor={id}>` if `label` prop provided.
- Derive validation class: `isValid === true` → `styles.valid`, `isValid === false` → `styles.invalid`, `undefined` → no class.
- Set `aria-invalid={isValid === false}` only when `isValid` is explicitly `false`.
- Keep native `onChange` signature — no wrapping needed.
- Conditionally render validation message below input when `isValid === false` and `validationMessage` is provided. Use `aria-describedby` linking the input to the message element.

Create `src/components/Input.module.css`:

- `.wrapper` — flex column, gap.
- `.label` — font-size, font-weight, color.
- `.input` — border, border-radius, padding, font-size, transition.
- `.input:focus` — outline with brand colour, box-shadow.
- `.valid` — green border, subtle green box-shadow on focus.
- `.invalid` — red border, subtle red box-shadow on focus.
- `.validationMessage` — small font-size, red color, margin-top.

Add an Input section to `src/App.tsx`:

- Text, email, and number input types, each wired to state so typed values are visible.
- An input with `isValid={true}` showing the valid style.
- An input with `isValid={false}` and a `validationMessage` showing the invalid style and message.
- An input with no validation props (neutral state).
- An input with a `label` prop and one without, to show both modes.

---

## Step 6 — Dropdown Tests

**Commit:** `test: add Dropdown component tests`

Create `src/components/Dropdown.test.tsx`. Test cases:

```
describe('Dropdown', () => {
  - renders with the selected option displayed in the trigger
  - renders with placeholder text when no option is selected
  - does NOT display the options list when closed
  - displays the options list when the trigger is clicked
  - calls onSelect with the correct value when an option is clicked
  - closes the options list after an option is selected
  - visually highlights the currently selected option (aria-selected)
  - closes when clicking outside the dropdown
  - has correct ARIA attributes: role="listbox" on options, aria-expanded on trigger
  - keyboard: opens on Enter/Space
  - keyboard: navigates options with ArrowDown/ArrowUp
  - keyboard: selects focused option on Enter
  - keyboard: closes on Escape
})
```

**Props interface to test against:**

```ts
interface DropdownProps {
  options: string[];
  selectedOption: string;
  onSelect: (option: string) => void;
  placeholder?: string;
}
```

---

## Step 7 — Dropdown Implementation

**Commit:** `feat: implement Dropdown component`

Create `src/components/Dropdown.tsx`:

- Manage `isOpen` state internally.
- Manage `focusedIndex` state for keyboard navigation.
- Trigger button: displays `selectedOption` or `placeholder`, toggles `isOpen`, sets `aria-expanded`, `aria-haspopup="listbox"`.
- Options list: `<ul role="listbox">` rendered conditionally.
- Each option: `<li role="option" aria-selected={option === selectedOption}>`.
- On option click: call `onSelect(option)`, close dropdown.
- Keyboard handling on the trigger and list:
  - `Enter` / `Space` → toggle open, or select focused option if open.
  - `Escape` → close.
  - `ArrowDown` → move focus down (wrap around).
  - `ArrowUp` → move focus up (wrap around).
- Use `useRef` to scroll focused option into view.

Create `src/hooks/useClickOutside.ts`:

```ts
function useClickOutside(ref: RefObject<HTMLElement>, handler: () => void): void
```

- Attach `mousedown` listener to `document` in `useEffect`.
- Call `handler` if click target is outside `ref.current`.
- Clean up listener on unmount.

Create `src/components/Dropdown.module.css`:

- `.dropdown` — position relative, inline-block.
- `.trigger` — styled like a form control (border, padding, flex with a chevron icon via CSS border trick or ▾ character).
- `.optionsList` — position absolute, top 100%, left 0, full width, border, border-radius, box-shadow, max-height with overflow-y auto, z-index.
- `.option` — padding, cursor pointer.
- `.option:hover`, `.optionFocused` — background highlight.
- `.optionSelected` — bold or background accent.

Add a Dropdown section to `src/App.tsx`:

- A dropdown with 5-6 options, wired to state. Display the currently selected value below it.
- A dropdown with a `placeholder` and no initial selection.
- A dropdown with a pre-selected option to show the selected highlight state.

---

## Step 8 — Modal Tests

**Commit:** `test: add Modal component tests`

Create `src/components/Modal.test.tsx`. Test cases:

```
describe('Modal', () => {
  - does NOT render anything when isOpen={false}
  - renders children content when isOpen={true}
  - renders into a portal (not inside the parent DOM node)
  - calls onClose when the overlay/backdrop is clicked
  - does NOT call onClose when the modal content area is clicked (event propagation stopped)
  - calls onClose when the close button is clicked
  - calls onClose when Escape key is pressed
  - has correct ARIA attributes: role="dialog", aria-modal="true"
  - accepts and applies aria-label or aria-labelledby
  - traps focus within the modal when open (Tab cycles through focusable elements)
  - returns focus to the previously focused element when closed
})
```

**Props interface to test against:**

```ts
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}
```

---

## Step 9 — Modal Implementation

**Commit:** `feat: implement Modal component`

Create `src/components/Modal.tsx`:

- Early return `null` if `!isOpen`.
- Use `ReactDOM.createPortal()` to render into `document.body`.
- Structure: overlay div > content div > close button + `{children}`.
- Overlay `onClick` → call `onClose`. Content `onClick` → `e.stopPropagation()`.
- Close button: `aria-label="Close"`, calls `onClose`.
- `useEffect` for Escape key listener (add on mount when open, clean up).
- `useEffect` to store `document.activeElement` on open, restore focus on close.
- Set `role="dialog"`, `aria-modal="true"`, forward `aria-label`/`aria-labelledby`.

Create `src/hooks/useFocusTrap.ts`:

```ts
function useFocusTrap(ref: RefObject<HTMLElement>, isActive: boolean): void
```

- Query all focusable elements inside `ref.current` (`a, button, input, textarea, select, [tabindex]`).
- On `keydown` Tab: if shift+tab on first element → focus last; if tab on last → focus first.
- On open: focus the first focusable element (or the close button).

Create `src/components/Modal.module.css`:

- `.overlay` — fixed, inset 0, background rgba(0,0,0,0.5), display flex, align/justify center, z-index 1000.
- `.content` — background white, border-radius, padding, min-width 400px, max-width 90vw, max-height 90vh, overflow-y auto, box-shadow, position relative.
- `.closeButton` — position absolute top-right, minimal styling, clear hit target (min 44x44px).
- Enter/exit animation (optional stretch): opacity + transform scale transition.

Add a Modal section to `src/App.tsx`:

- A button that opens a modal. Modal content includes a heading, paragraph, and a "Confirm" button to demonstrate focusable content inside and focus trapping.
- A button that opens a modal with `aria-labelledby` pointing to a heading inside it.
- Demonstrate that clicking the overlay closes the modal vs clicking content does not.

---

## Step 10 — README

**Commit:** `docs: add README with setup instructions and architecture notes`

Write `README.md` covering:

1. **Getting Started** — `npm install`, `npm run dev`, `npm test`.
2. **Architecture Decisions**:
   - Vite over CRA for speed and modern defaults.
   - CSS Modules for zero-runtime scoped styling with CSS custom properties for theming. Chosen over runtime CSS-in-JS (Emotion/styled-components) because the ecosystem is moving away from runtime solutions due to Server Components incompatibility and performance overhead. Familiar with Emotion through MUI v5 and Tailwind for application-level work, but CSS Modules is the right fit for a distributable library with zero consumer dependencies.
   - Vitest + RTL for fast, Jest-compatible testing integrated with Vite.
   - `forwardRef` + `...rest` spreading on all components for composability.
   - Flat component file structure — no unnecessary nesting for a library of this size. Directories should be introduced when components grow to have sub-components, not preemptively.
   - No barrel exports — direct imports avoid tree-shaking issues. A published library would use package.json `exports` field to define subpath exports for clean consumer ergonomics.
   - `sideEffects: ["*.css"]` in package.json to enable aggressive tree-shaking while preserving CSS imports.
3. **Accessibility**:
   - All components meet WCAG 2.1 AA keyboard and screen reader requirements.
   - Dropdown implements full keyboard navigation and ARIA listbox pattern.
   - Modal implements focus trapping and portal rendering.
   - Input uses `aria-invalid`, `aria-describedby` for validation feedback.
4. **Testing** — All 4 components have comprehensive tests covering rendering, interaction, accessibility, and edge cases.
5. **Usage examples** — Brief code snippets for each component.

---

## Design Tokens / Theming

Use these CSS custom properties in a `:root` block (in `src/index.css` or similar) so all components share a consistent look:

```css
:root {
  --color-primary: #4f46e5;
  --color-primary-hover: #4338ca;
  --color-secondary: #6b7280;
  --color-secondary-hover: #4b5563;
  --color-danger: #dc2626;
  --color-danger-hover: #b91c1c;
  --color-success: #16a34a;
  --color-error: #dc2626;
  --color-text: #1f2937;
  --color-text-light: #6b7280;
  --color-border: #d1d5db;
  --color-bg: #ffffff;
  --color-bg-hover: #f9fafb;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.15);
  --font-family: 'Inter', system-ui, -apple-system, sans-serif;
  --font-size-sm: 0.875rem;
  --font-size-md: 1rem;
  --font-size-lg: 1.125rem;
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
}
```

---

## Checklist

- [x] Step 1: Project scaffold
- [x] Step 2: Button tests (red)
- [x] Step 3: Button implementation (green)
- [x] Step 4: Input tests (red)
- [x] Step 5: Input implementation (green)
- [x] Step 6: Dropdown tests (red)
- [x] Step 7: Dropdown implementation (green)
- [x] Step 8: Modal tests (red)
- [x] Step 9: Modal implementation (green)
- [x] Step 10: README
- [x] Final: All tests pass, `npm run lint` and `npm run format:check` pass, `npm run build` succeeds, demo page looks good
