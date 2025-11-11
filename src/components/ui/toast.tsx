"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  ROLES,
  KEY_CODES,
  isKeyboardEvent,
  isActivationKey,
} from "@/lib/utils/accessibility";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
  isClosable?: boolean;
  onClose?: (id: string) => void;
  position?: ToastPosition;
  className?: string;
}

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export const Toast: React.FC<ToastProps> = ({
  id,
  type,
  title,
  description,
  duration = 5000,
  isClosable = true,
  onClose,
  position = "top-right",
  className,
}) => {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isExiting, setIsExiting] = React.useState(false);
  const timerRef = React.useRef<NodeJS.Timeout>();
  const toastRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    // Trigger entrance animation
    const entranceTimer = setTimeout(() => {
      setIsVisible(true);
    }, 100);

    // Auto-dismiss timer
    if (duration > 0 && isClosable) {
      timerRef.current = setTimeout(() => {
        handleClose();
      }, duration);
    }

    return () => {
      clearTimeout(entranceTimer);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [duration, isClosable]);

  React.useEffect(() => {
    if (toastRef.current && isVisible) {
      toastRef.current.focus();
    }
  }, [isVisible]);

  const handleClose = () => {
    setIsExiting(true);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Wait for exit animation to complete
    setTimeout(() => {
      onClose?.(id);
    }, 300);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (isActivationKey(event.key) || event.key === KEY_CODES.ESCAPE) {
      event.preventDefault();
      handleClose();
    }
  };

  const typeStyles = {
    success: "border-green-500 bg-green-50 text-green-900",
    error: "border-red-500 bg-red-50 text-red-900",
    warning: "border-yellow-500 bg-yellow-50 text-yellow-900",
    info: "border-blue-500 bg-blue-50 text-blue-900",
  };

  const iconStyles = {
    success: "text-green-600",
    error: "text-red-600",
    warning: "text-yellow-600",
    info: "text-blue-600",
  };

  const positionStyles = {
    "top-left": "top-4 left-4",
    "top-center": "top-4 left-1/2 transform -translate-x-1/2",
    "top-right": "top-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "bottom-center": "bottom-4 left-1/2 transform -translate-x-1/2",
    "bottom-right": "bottom-4 right-4",
  };

  return (
    <div
      ref={toastRef}
      role='status'
      aria-live='polite'
      aria-atomic='true'
      tabIndex={-1}
      className={cn(
        "fixed z-50 max-w-sm w-full rounded-lg border shadow-lg transition-all duration-300 ease-in-out",
        "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        typeStyles[type],
        positionStyles[position],
        !isVisible && "opacity-0 translate-y-2",
        isVisible && !isExiting && "opacity-100 translate-y-0",
        isExiting && "opacity-0 translate-x-full",
        className
      )}
      onKeyDown={handleKeyDown}
    >
      <div className='flex items-start p-4'>
        <div className='flex-shrink-0'>
          <ToastIcon
            type={type}
            className={iconStyles[type]}
          />
        </div>

        <div className='ml-3 flex-1'>
          <h3 className='text-sm font-medium'>{title}</h3>
          {description && (
            <p className='mt-1 text-sm opacity-90'>{description}</p>
          )}
        </div>

        {isClosable && (
          <div className='ml-4 flex-shrink-0'>
            <button
              onClick={handleClose}
              className='inline-flex rounded-md p-1 hover:bg-black hover:bg-opacity-10 focus:outline-none focus:ring-2 focus:ring-ring'
              aria-label='Close notification'
              type='button'
            >
              <XIcon className='h-4 w-4' />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const ToastIcon = ({
  type,
  className,
}: {
  type: ToastType;
  className?: string;
}) => {
  const icons = {
    success: (
      <svg
        className={cn("h-5 w-5", className)}
        fill='currentColor'
        viewBox='0 0 20 20'
      >
        <path
          fillRule='evenodd'
          d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
          clipRule='evenodd'
        />
      </svg>
    ),
    error: (
      <svg
        className={cn("h-5 w-5", className)}
        fill='currentColor'
        viewBox='0 0 20 20'
      >
        <path
          fillRule='evenodd'
          d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z'
          clipRule='evenodd'
        />
      </svg>
    ),
    warning: (
      <svg
        className={cn("h-5 w-5", className)}
        fill='currentColor'
        viewBox='0 0 20 20'
      >
        <path
          fillRule='evenodd'
          d='M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z'
          clipRule='evenodd'
        />
      </svg>
    ),
    info: (
      <svg
        className={cn("h-5 w-5", className)}
        fill='currentColor'
        viewBox='0 0 20 20'
      >
        <path
          fillRule='evenodd'
          d='M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z'
          clipRule='evenodd'
        />
      </svg>
    ),
  };

  return icons[type];
};

const XIcon = ({ className }: { className?: string }) => (
  <svg
    className={cn("h-4 w-4", className)}
    fill='currentColor'
    viewBox='0 0 20 20'
  >
    <path
      fillRule='evenodd'
      d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z'
      clipRule='evenodd'
    />
  </svg>
);

// Toast Container Component
export interface ToastContainerProps {
  position?: ToastPosition;
  maxToasts?: number;
  className?: string;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  position = "top-right",
  maxToasts = 5,
  className,
}) => {
  const [toasts, setToasts] = React.useState<ToastProps[]>([]);

  const addToast = (toast: Omit<ToastProps, "id">) => {
    const newToast: ToastProps = {
      ...toast,
      id: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      position,
    };

    setToasts((prev) => {
      const updated = [...prev, newToast];
      return updated.length > maxToasts ? updated.slice(-maxToasts) : updated;
    });
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  React.useImperativeHandle(React.useRef({ addToast, removeToast }), () => ({
    addToast,
    removeToast,
  }));

  return (
    <div className={cn("fixed z-50", className)}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          {...toast}
          onClose={removeToast}
          position={position}
        />
      ))}
    </div>
  );
};

// Toast Hook
export const useToast = () => {
  const toastContainerRef = React.useRef<{
    addToast: (toast: Omit<ToastProps, "id">) => void;
  }>();

  const toast = (props: Omit<ToastProps, "id">) => {
    if (toastContainerRef.current) {
      toastContainerRef.current.addToast(props);
    }
  };

  return {
    toast,
    success: (title: string, description?: string) =>
      toast({ type: "success", title, description }),
    error: (title: string, description?: string) =>
      toast({ type: "error", title, description }),
    warning: (title: string, description?: string) =>
      toast({ type: "warning", title, description }),
    info: (title: string, description?: string) =>
      toast({ type: "info", title, description }),
  };
};
