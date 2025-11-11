import * as React from "react";
import { cn } from "@/lib/utils";
import { ROLES, getFormFieldAriaProps } from "@/lib/utils/accessibility";

export interface FormFieldProps {
  name: string;
  label: string;
  required?: boolean;
  error?: string;
  helpText?: string;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
  helpTextClassName?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  name,
  label,
  required = false,
  error,
  helpText,
  children,
  className,
  labelClassName,
  errorClassName,
  helpTextClassName,
}) => {
  const fieldId = `field-${name}`;
  const errorId = `error-${name}`;
  const helpTextId = `help-${name}`;

  const ariaProps = getFormFieldAriaProps({
    error,
    helpText,
    fieldId,
    errorId,
    helpTextId,
  });

  return (
    <div className={cn("space-y-2", className)}>
      <label
        htmlFor={fieldId}
        className={cn(
          "block text-sm font-medium text-gray-700",
          required && "after:content-['*'] after:ml-0.5 after:text-red-500",
          error && "text-red-600",
          labelClassName
        )}
      >
        {label}
      </label>

      {React.cloneElement(children as React.ReactElement, {
        id: fieldId,
        "aria-invalid": !!error,
        "aria-describedby": ariaProps["aria-describedby"],
        ...ariaProps,
      })}

      {error && (
        <p
          id={errorId}
          className={cn("text-sm text-red-600", errorClassName)}
          role={ROLES.ALERT}
        >
          {error}
        </p>
      )}

      {helpText && !error && (
        <p
          id={helpTextId}
          className={cn("text-sm text-gray-500", helpTextClassName)}
        >
          {helpText}
        </p>
      )}
    </div>
  );
};

export interface FormSectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  children,
  className,
  titleClassName,
  descriptionClassName,
}) => {
  return (
    <div className={cn("space-y-6", className)}>
      {(title || description) && (
        <div>
          {title && (
            <h3
              className={cn(
                "text-lg font-medium text-gray-900",
                titleClassName
              )}
            >
              {title}
            </h3>
          )}
          {description && (
            <p
              className={cn("mt-1 text-sm text-gray-500", descriptionClassName)}
            >
              {description}
            </p>
          )}
        </div>
      )}
      <div className='space-y-4'>{children}</div>
    </div>
  );
};

export interface FormActionsProps {
  children: React.ReactNode;
  className?: string;
  align?: "left" | "center" | "right";
  spacing?: "tight" | "normal" | "loose";
}

export const FormActions: React.FC<FormActionsProps> = ({
  children,
  className,
  align = "right",
  spacing = "normal",
}) => {
  const alignClasses = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
  };

  const spacingClasses = {
    tight: "space-x-2",
    normal: "space-x-4",
    loose: "space-x-6",
  };

  return (
    <div
      className={cn(
        "flex items-center",
        alignClasses[align],
        spacingClasses[spacing],
        className
      )}
    >
      {children}
    </div>
  );
};

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  children: React.ReactNode;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  validateOnSubmit?: boolean;
  className?: string;
}

export const Form: React.FC<FormProps> = ({
  children,
  onSubmit,
  validateOnSubmit = true,
  className,
  ...props
}) => {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (validateOnSubmit) {
      const form = event.currentTarget;
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();

        // Focus first invalid field
        const firstInvalidField = form.querySelector(
          '[aria-invalid="true"]'
        ) as HTMLElement;
        if (firstInvalidField) {
          firstInvalidField.focus();
        }
        return;
      }
    }

    onSubmit?.(event);
  };

  return (
    <form
      noValidate={!validateOnSubmit}
      onSubmit={handleSubmit}
      className={cn("space-y-6", className)}
      role={ROLES.FORM}
      {...props}
    >
      {children}
    </form>
  );
};

export interface InputGroupProps {
  children: React.ReactNode;
  className?: string;
  size?: "small" | "medium" | "large";
}

export const InputGroup: React.FC<InputGroupProps> = ({
  children,
  className,
  size = "medium",
}) => {
  const sizeClasses = {
    small: "text-sm",
    medium: "text-base",
    large: "text-lg",
  };

  return (
    <div className={cn("relative", sizeClasses[size], className)}>
      {children}
    </div>
  );
};

export interface InputAddonProps {
  children: React.ReactNode;
  position: "left" | "right";
  className?: string;
}

export const InputAddon: React.FC<InputAddonProps> = ({
  children,
  position,
  className,
}) => {
  const positionClasses = {
    left: "left-0 pl-3",
    right: "right-0 pr-3",
  };

  return (
    <div
      className={cn(
        "absolute inset-y-0 flex items-center pointer-events-none",
        positionClasses[position],
        className
      )}
    >
      {children}
    </div>
  );
};

export interface CharacterCounterProps {
  current: number;
  max?: number;
  min?: number;
  className?: string;
  warningThreshold?: number;
}

export const CharacterCounter: React.FC<CharacterCounterProps> = ({
  current,
  max,
  min,
  className,
  warningThreshold = 0.8,
}) => {
  const getColorClass = () => {
    if (max && current > max) return "text-red-600";
    if (max && current >= max * warningThreshold) return "text-yellow-600";
    if (min && current < min) return "text-red-600";
    return "text-gray-500";
  };

  const getText = () => {
    if (max !== undefined && min !== undefined) {
      return `${current} / ${min} - ${max}`;
    }
    if (max !== undefined) {
      return `${current} / ${max}`;
    }
    if (min !== undefined) {
      return `${current} (min: ${min})`;
    }
    return current.toString();
  };

  return (
    <div className={cn("text-xs", getColorClass(), className)}>{getText()}</div>
  );
};

export interface FormErrorSummaryProps {
  errors: Record<string, string>;
  title?: string;
  className?: string;
  onErrorClick?: (fieldName: string) => void;
}

export const FormErrorSummary: React.FC<FormErrorSummaryProps> = ({
  errors,
  title = "Please correct the following errors:",
  className,
  onErrorClick,
}) => {
  const errorEntries = Object.entries(errors);

  if (errorEntries.length === 0) return null;

  const handleErrorClick = (fieldName: string) => {
    const fieldElement = document.querySelector(
      `[name="${fieldName}"], #field-${fieldName}`
    ) as HTMLElement;
    if (fieldElement) {
      fieldElement.focus();
      fieldElement.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    onErrorClick?.(fieldName);
  };

  return (
    <div
      className={cn("rounded-md bg-red-50 p-4", className)}
      role={ROLES.ALERT}
    >
      <div className='flex'>
        <div className='flex-shrink-0'>
          <svg
            className='h-5 w-5 text-red-400'
            viewBox='0 0 20 20'
            fill='currentColor'
          >
            <path
              fillRule='evenodd'
              d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z'
              clipRule='evenodd'
            />
          </svg>
        </div>
        <div className='ml-3'>
          <h3 className='text-sm font-medium text-red-800'>{title}</h3>
          <div className='mt-2 text-sm text-red-700'>
            <ul className='list-disc pl-5 space-y-1'>
              {errorEntries.map(([fieldName, error]) => (
                <li key={fieldName}>
                  <button
                    onClick={() => handleErrorClick(fieldName)}
                    className='text-red-600 hover:text-red-800 underline focus:outline-none focus:ring-2 focus:ring-red-500 rounded'
                    type='button'
                  >
                    {error}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
