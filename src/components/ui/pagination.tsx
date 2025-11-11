// @ts-ignore
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./index";
import {
  ROLES,
  KEY_CODES,
  isKeyboardEvent,
  isActivationKey,
} from "@/lib/utils/accessibility";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxVisiblePages?: number;
  showFirstLast?: boolean;
  showPrevNext?: boolean;
  size?: "small" | "medium" | "large";
  variant?: "default" | "outline";
  className?: string;
  itemClassName?: string;
  activeClassName?: string;
  disabledClassName?: string;
  ariaLabel?: string;
}

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  maxVisiblePages = 5,
  showFirstLast = true,
  showPrevNext = true,
  size = "medium",
  variant = "outline",
  className,
  itemClassName,
  activeClassName,
  disabledClassName,
  ariaLabel = "Pagination navigation",
}: PaginationProps) => {
  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent, page: number) => {
    if (isActivationKey(event.key)) {
      event.preventDefault();
      handlePageClick(page);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const halfVisible = Math.floor(maxVisiblePages / 2);

    let startPage = Math.max(1, currentPage - halfVisible);
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // Add ellipsis and first pages if needed
    if (startPage > 1) {
      pages.push(
        <PageButton
          key={1}
          page={1}
          currentPage={currentPage}
          onClick={handlePageClick}
          onKeyDown={handleKeyDown}
          size={size}
          variant={variant}
          className={itemClassName}
          activeClassName={activeClassName}
          ariaLabel='Go to page 1'
        />
      );

      if (startPage > 2) {
        pages.push(
          <span
            key='ellipsis-start'
            className={cn(
              "px-3 py-2 text-sm text-muted-foreground",
              size === "small" && "px-2 py-1 text-xs",
              size === "large" && "px-4 py-3 text-base",
              itemClassName
            )}
            aria-hidden='true'
          >
            ...
          </span>
        );
      }
    }

    // Add visible page numbers
    for (let page = startPage; page <= endPage; page++) {
      pages.push(
        <PageButton
          key={page}
          page={page}
          currentPage={currentPage}
          onClick={handlePageClick}
          onKeyDown={handleKeyDown}
          size={size}
          variant={variant}
          className={itemClassName}
          activeClassName={activeClassName}
          ariaLabel={`Go to page ${page}`}
        />
      );
    }

    // Add ellipsis and last pages if needed
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(
          <span
            key='ellipsis-end'
            className={cn(
              "px-3 py-2 text-sm text-muted-foreground",
              size === "small" && "px-2 py-1 text-xs",
              size === "large" && "px-4 py-3 text-base",
              itemClassName
            )}
            aria-hidden='true'
          >
            ...
          </span>
        );
      }

      pages.push(
        <PageButton
          key={totalPages}
          page={totalPages}
          currentPage={currentPage}
          onClick={handlePageClick}
          onKeyDown={handleKeyDown}
          size={size}
          variant={variant}
          className={itemClassName}
          activeClassName={activeClassName}
          ariaLabel={`Go to page ${totalPages}`}
        />
      );
    }

    return pages;
  };

  return (
    <nav
      className={cn("flex items-center justify-center space-x-2", className)}
      role='navigation'
      aria-label={ariaLabel}
    >
      {showFirstLast && (
        <PageButton
          page={1}
          currentPage={currentPage}
          onClick={handlePageClick}
          onKeyDown={handleKeyDown}
          size={size}
          variant={variant}
          disabled={currentPage === 1}
          className={itemClassName}
          disabledClassName={disabledClassName}
          ariaLabel='Go to first page'
        >
          <ChevronDoubleLeftIcon size={size} />
        </PageButton>
      )}

      {showPrevNext && (
        <PageButton
          page={currentPage - 1}
          currentPage={currentPage}
          onClick={handlePageClick}
          onKeyDown={handleKeyDown}
          size={size}
          variant={variant}
          disabled={currentPage === 1}
          className={itemClassName}
          disabledClassName={disabledClassName}
          ariaLabel='Go to previous page'
        >
          <ChevronLeftIcon size={size} />
        </PageButton>
      )}

      {renderPageNumbers()}

      {showPrevNext && (
        <PageButton
          page={currentPage + 1}
          currentPage={currentPage}
          onClick={handlePageClick}
          onKeyDown={handleKeyDown}
          size={size}
          variant={variant}
          disabled={currentPage === totalPages}
          className={itemClassName}
          disabledClassName={disabledClassName}
          ariaLabel='Go to next page'
        >
          <ChevronRightIcon size={size} />
        </PageButton>
      )}

      {showFirstLast && (
        <PageButton
          page={totalPages}
          currentPage={currentPage}
          onClick={handlePageClick}
          onKeyDown={handleKeyDown}
          size={size}
          variant={variant}
          disabled={currentPage === totalPages}
          className={itemClassName}
          disabledClassName={disabledClassName}
          ariaLabel='Go to last page'
        >
          <ChevronDoubleRightIcon size={size} />
        </PageButton>
      )}
    </nav>
  );
};

interface PageButtonProps {
  page: number;
  currentPage: number;
  onClick: (page: number) => void;
  onKeyDown: (event: React.KeyboardEvent, page: number) => void;
  children?: React.ReactNode;
  size: "small" | "medium" | "large";
  variant: "default" | "outline";
  disabled?: boolean;
  className?: string;
  activeClassName?: string;
  disabledClassName?: string;
  ariaLabel: string;
}

const PageButton = ({
  page,
  currentPage,
  onClick,
  onKeyDown,
  children,
  size,
  variant,
  disabled,
  className,
  activeClassName,
  disabledClassName,
  ariaLabel,
}: PageButtonProps) => {
  const isActive = page === currentPage;

  const sizeClasses = {
    small: "px-2 py-1 text-xs",
    medium: "px-3 py-2 text-sm",
    large: "px-4 py-3 text-base",
  };

  const variantClasses = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline:
      "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
  };

  const activeClasses = {
    default: "bg-primary text-primary-foreground",
    outline: "bg-accent text-accent-foreground",
  };

  return (
    <button
      onClick={() => onClick(page)}
      onKeyDown={(event) => onKeyDown(event, page)}
      disabled={disabled || isActive}
      className={cn(
        "inline-flex items-center justify-center font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none",
        sizeClasses[size],
        !isActive && !disabled && variantClasses[variant],
        isActive && activeClasses[variant],
        disabled && "opacity-50 cursor-not-allowed",
        activeClassName,
        disabledClassName,
        className
      )}
      role={ROLES.BUTTON}
      aria-label={ariaLabel}
      aria-current={isActive ? "page" : undefined}
      tabIndex={disabled ? -1 : 0}
    >
      {children || page}
    </button>
  );
};

// Icon components
const ChevronLeftIcon = ({
  size = "medium",
}: {
  size?: "small" | "medium" | "large";
}) => {
  const sizeClasses = {
    small: "h-3 w-3",
    medium: "h-4 w-4",
    large: "h-5 w-5",
  };

  return (
    <svg
      className={sizeClasses[size]}
      fill='none'
      stroke='currentColor'
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M15 19l-7-7 7-7'
      />
    </svg>
  );
};

const ChevronRightIcon = ({
  size = "medium",
}: {
  size?: "small" | "medium" | "large";
}) => {
  const sizeClasses = {
    small: "h-3 w-3",
    medium: "h-4 w-4",
    large: "h-5 w-5",
  };

  return (
    <svg
      className={sizeClasses[size]}
      fill='none'
      stroke='currentColor'
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M9 5l7 7-7 7'
      />
    </svg>
  );
};

const ChevronDoubleLeftIcon = ({
  size = "medium",
}: {
  size?: "small" | "medium" | "large";
}) => {
  const sizeClasses = {
    small: "h-3 w-3",
    medium: "h-4 w-4",
    large: "h-5 w-5",
  };

  return (
    <svg
      className={sizeClasses[size]}
      fill='none'
      stroke='currentColor'
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M11 19l-7-7 7-7m8 14l-7-7 7-7'
      />
    </svg>
  );
};

const ChevronDoubleRightIcon = ({
  size = "medium",
}: {
  size?: "small" | "medium" | "large";
}) => {
  const sizeClasses = {
    small: "h-3 w-3",
    medium: "h-4 w-4",
    large: "h-5 w-5",
  };

  return (
    <svg
      className={sizeClasses[size]}
      fill='none'
      stroke='currentColor'
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d='M13 5l7 7-7 7M5 5l7 7-7 7'
      />
    </svg>
  );
};

export { Pagination };
