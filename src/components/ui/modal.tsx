import * as React from 'react'
import { cn } from '@/lib/utils'
import { KEY_CODES, focusFirstElement, trapFocus, getFocusableElements } from '@/lib/utils/accessibility'
import { getContainerClass } from '@/lib/utils/responsive'
import { Button } from './index'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  children: React.ReactNode
  size?: 'small' | 'medium' | 'large' | 'full'
  variant?: 'default' | 'danger'
  closeOnOverlayClick?: boolean
  closeOnEscape?: boolean
  showCloseButton?: boolean
  className?: string
  overlayClassName?: string
  contentClassName?: string
  headerClassName?: string
  bodyClassName?: string
  footerClassName?: string
  footer?: React.ReactNode
  ariaLabelledBy?: string
  ariaDescribedBy?: string
}

const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'medium',
  variant = 'default',
  closeOnOverlayClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  className,
  overlayClassName,
  contentClassName,
  headerClassName,
  bodyClassName,
  footerClassName,
  footer,
  ariaLabelledBy,
  ariaDescribedBy,
}: ModalProps) => {
  const modalRef = React.useRef<HTMLDivElement>(null)
  const previousActiveElement = React.useRef<HTMLElement | null>(null)
  const [isAnimating, setIsAnimating] = React.useState(false)

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (closeOnEscape && event.key === KEY_CODES.ESCAPE && isOpen) {
        event.preventDefault()
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose, closeOnEscape])

  // Handle focus management
  React.useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement
      
      // Focus the modal after a brief delay to ensure it's rendered
      setTimeout(() => {
        if (modalRef.current) {
          focusFirstElement(modalRef.current)
        }
      }, 100)

      // Prevent body scroll
      document.body.style.overflow = 'hidden'
    } else {
      // Restore focus to the previously focused element
      if (previousActiveElement.current) {
        previousActiveElement.current.focus()
      }

      // Restore body scroll
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Handle overlay click
  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (closeOnOverlayClick && event.target === event.currentTarget) {
      onClose()
    }
  }

  // Handle keydown for focus trapping
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isOpen && modalRef.current) {
      trapFocus(modalRef.current, event as any)
    }
  }

  if (!isOpen && !isAnimating) return null

  const sizeClasses = {
    small: 'max-w-md',
    medium: 'max-w-2xl',
    large: 'max-w-4xl',
    full: 'max-w-full mx-4',
  }

  const variantClasses = {
    default: '',
    danger: 'border-destructive',
  }

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center p-4',
        'bg-black/50 backdrop-blur-sm',
        'transition-opacity duration-200',
        isOpen ? 'opacity-100' : 'opacity-0',
        overlayClassName
      )}
      onClick={handleOverlayClick}
      role="presentation"
      aria-hidden="true"
    >
      <div
        ref={modalRef}
        className={cn(
          'relative bg-background rounded-lg shadow-lg',
          'w-full max-h-[90vh] overflow-hidden',
          'outline-none focus:outline-none',
          'transition-all duration-200',
          isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0',
          sizeClasses[size],
          variantClasses[variant],
          contentClassName
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabelledBy || (title ? 'modal-title' : undefined)}
        aria-describedBy={ariaDescribedBy || (description ? 'modal-description' : undefined)}
        onKeyDown={handleKeyDown}
        tabIndex={-1}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className={cn('flex items-center justify-between p-6 border-b', headerClassName)}>
            <div className="flex-1">
              {title && (
                <h2
                  id="modal-title"
                  className="text-lg font-semibold text-foreground"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p
                  id="modal-description"
                  className="text-sm text-muted-foreground mt-1"
                >
                  {description}
                </p>
              )}
            </div>
            {showCloseButton && (
              <Button
                variant="ghost"
                size="small"
                onClick={onClose}
                className="ml-4 p-2"
                aria-label="Close modal"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </Button>
            )}
          </div>
        )}

        {/* Body */}
        <div className={cn('p-6 overflow-y-auto', bodyClassName)}>
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className={cn('flex items-center justify-end p-6 border-t space-x-3', footerClassName)}>
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export interface ConfirmationModalProps extends Omit<ModalProps, 'children' | 'footer'> {
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  confirmVariant?: 'default' | 'destructive'
  loading?: boolean
}

const ConfirmationModal = ({
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  confirmVariant = 'default',
  loading = false,
  ...modalProps
}: ConfirmationModalProps) => {
  const handleConfirm = () => {
    if (!loading) {
      onConfirm()
    }
  }

  return (
    <Modal
      {...modalProps}
      size="small"
      footer={
        <>
          <Button
            variant="outline"
            onClick={modalProps.onClose}
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            variant={confirmVariant}
            onClick={handleConfirm}
            loading={loading}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 mb-4">
          <svg
            className="h-6 w-6 text-yellow-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>
        <p className="text-foreground">{message}</p>
      </div>
    </Modal>
  )
}

export interface LoadingModalProps extends Omit<ModalProps, 'children' | 'footer' | 'showCloseButton'> {
  title?: string
  message?: string
}

const LoadingModal = ({
  title = 'Loading...',
  message,
  ...modalProps
}: LoadingModalProps) => {
  return (
    <Modal
      {...modalProps}
      size="small"
      showCloseButton={false}
      closeOnEscape={false}
      closeOnOverlayClick={false}
    >
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
        <h3 className="text-lg font-medium text-foreground mt-4">{title}</h3>
        {message && (
          <p className="text-sm text-muted-foreground mt-2">{message}</p>
        )}
      </div>
    </Modal>
  )
}

export { Modal, ConfirmationModal, LoadingModal }