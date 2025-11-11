// Accessibility utilities for keyboard navigation and screen readers

export const KEY_CODES = {
  ENTER: 'Enter',
  SPACE: ' ',
  ESCAPE: 'Escape',
  TAB: 'Tab',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
  HOME: 'Home',
  END: 'End',
  PAGE_UP: 'PageUp',
  PAGE_DOWN: 'PageDown',
} as const

export const ROLES = {
  BUTTON: 'button',
  LINK: 'link',
  MENU: 'menu',
  MENU_ITEM: 'menuitem',
  MENU_ITEM_CHECKBOX: 'menuitemcheckbox',
  MENU_ITEM_RADIO: 'menuitemradio',
  OPTION: 'option',
  LISTBOX: 'listbox',
  TEXTBOX: 'textbox',
  COMBOBOX: 'combobox',
  CHECKBOX: 'checkbox',
  RADIO: 'radio',
  SWITCH: 'switch',
  TAB: 'tab',
  TAB_PANEL: 'tabpanel',
  TAB_LIST: 'tablist',
  GRID: 'grid',
  GRID_CELL: 'gridcell',
  ROW: 'row',
  COLUMN_HEADER: 'columnheader',
  ROW_HEADER: 'rowheader',
  ALERT: 'alert',
  ALERT_DIALOG: 'alertdialog',
  DIALOG: 'dialog',
  PROGRESSBAR: 'progressbar',
  STATUS: 'status',
  TOOLTIP: 'tooltip',
} as const

export const ARIA_LABELS = {
  LABELLED_BY: 'aria-labelledby',
  DESCRIBED_BY: 'aria-describedby',
  EXPANDED: 'aria-expanded',
  SELECTED: 'aria-selected',
  CHECKED: 'aria-checked',
  PRESSED: 'aria-pressed',
  DISABLED: 'aria-disabled',
  HIDDEN: 'aria-hidden',
  INVALID: 'aria-invalid',
  REQUIRED: 'aria-required',
  READONLY: 'aria-readonly',
  MULTISELECTABLE: 'aria-multiselectable',
  ORIENTATION: 'aria-orientation',
  VALUE_NOW: 'aria-valuenow',
  VALUE_MIN: 'aria-valuemin',
  VALUE_MAX: 'aria-valuemax',
  VALUE_TEXT: 'aria-valuetext',
  LIVE: 'aria-live',
  ATOMIC: 'aria-atomic',
  RELEVANT: 'aria-relevant',
  BUSY: 'aria-busy',
} as const

// Focus management utilities
export function focusElement(element: HTMLElement | null) {
  if (element && typeof element.focus === 'function') {
    element.focus()
  }
}

export function focusFirstElement(container: HTMLElement) {
  const focusableElements = getFocusableElements(container)
  if (focusableElements.length > 0) {
    focusElement(focusableElements[0] as HTMLElement)
  }
}

export function focusLastElement(container: HTMLElement) {
  const focusableElements = getFocusableElements(container)
  if (focusableElements.length > 0) {
    focusElement(focusableElements[focusableElements.length - 1] as HTMLElement)
  }
}

export function getFocusableElements(container: HTMLElement): Element[] {
  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'textarea:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]',
    'details > summary:first-of-type',
    'details',
  ].join(', ')

  return Array.from(container.querySelectorAll(focusableSelectors))
}

export function trapFocus(container: HTMLElement, event: KeyboardEvent) {
  const focusableElements = getFocusableElements(container)
  const firstElement = focusableElements[0] as HTMLElement
  const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement

  if (event.key === KEY_CODES.TAB) {
    if (event.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstElement) {
        event.preventDefault()
        focusElement(lastElement)
      }
    } else {
      // Tab
      if (document.activeElement === lastElement) {
        event.preventDefault()
        focusElement(firstElement)
      }
    }
  }
}

// Screen reader utilities
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite') {
  const announcement = document.createElement('div')
  announcement.setAttribute('role', 'status')
  announcement.setAttribute('aria-live', priority)
  announcement.setAttribute('aria-atomic', 'true')
  announcement.className = 'sr-only' // Tailwind's screen reader only class
  announcement.textContent = message

  document.body.appendChild(announcement)
  
  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement)
  }, 1000)
}

// Keyboard event utilities
export function isKeyboardEvent(event: Event): event is KeyboardEvent {
  return event.type === 'keydown' || event.type === 'keyup' || event.type === 'keypress'
}

export function getKeyCode(event: KeyboardEvent): string {
  return event.key || event.code
}

export function isActivationKey(key: string): boolean {
  return key === KEY_CODES.ENTER || key === KEY_CODES.SPACE
}

// Form accessibility utilities
export function getFormFieldAriaProps(options: {
  id: string
  label?: string
  error?: string
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  invalid?: boolean
}) {
  const ariaProps: Record<string, any> = {}

  if (options.label) {
    ariaProps['aria-labelledby'] = `${options.id}-label`
  }

  if (options.error) {
    ariaProps['aria-describedby'] = `${options.id}-error`
  }

  if (options.required) {
    ariaProps['aria-required'] = true
  }

  if (options.disabled) {
    ariaProps['aria-disabled'] = true
  }

  if (options.readonly) {
    ariaProps['aria-readonly'] = true
  }

  if (options.invalid) {
    ariaProps['aria-invalid'] = true
  }

  return ariaProps
}

// Color contrast utilities
export function getContrastRatio(color1: string, color2: string): number {
  // Convert hex to RGB
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null
  }

  // Calculate relative luminance
  const getLuminance = (rgb: { r: number; g: number; b: number }) => {
    const { r, g, b } = rgb
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    })
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
  }

  const rgb1 = hexToRgb(color1)
  const rgb2 = hexToRgb(color2)

  if (!rgb1 || !rgb2) return 0

  const l1 = getLuminance(rgb1)
  const l2 = getLuminance(rgb2)

  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

export function meetsWCAGContrastRatio(ratio: number, level: 'AA' | 'AAA' = 'AA'): boolean {
  const requiredRatios = {
    AA: 4.5,
    AAA: 7,
  }
  return ratio >= requiredRatios[level]
}

// Touch/mobile accessibility utilities
export function isTouchDevice(): boolean {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0
}

export function getTouchTargetSize(element: HTMLElement): { width: number; height: number } {
  const rect = element.getBoundingClientRect()
  return {
    width: Math.max(rect.width, 44), // Minimum 44px for touch targets
    height: Math.max(rect.height, 44),
  }
}

// High contrast mode detection
export function isHighContrastMode(): boolean {
  return window.matchMedia('(prefers-contrast: high)').matches
}

// Reduced motion detection
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Dark mode detection
export function prefersDarkMode(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}