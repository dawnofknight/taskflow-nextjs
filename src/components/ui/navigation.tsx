import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  ROLES,
  KEY_CODES,
  isKeyboardEvent,
  isActivationKey,
} from "@/lib/utils/accessibility";

export interface NavItem {
  href: string;
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  external?: boolean;
  children?: NavItem[];
  badge?: string | number;
  tooltip?: string;
}

export interface NavProps {
  items: NavItem[];
  orientation?: "horizontal" | "vertical";
  variant?: "default" | "tabs" | "pills" | "sidebar";
  size?: "sm" | "md" | "lg";
  className?: string;
  itemClassName?: string;
  activeClassName?: string;
  onItemClick?: (item: NavItem) => void;
  ariaLabel?: string;
}

export const Nav: React.FC<NavProps> = ({
  items,
  orientation = "horizontal",
  variant = "default",
  size = "md",
  className,
  itemClassName,
  activeClassName,
  onItemClick,
  ariaLabel = "Navigation",
}) => {
  const pathname = usePathname();
  const [activeIndex, setActiveIndex] = React.useState(0);
  const navRef = React.useRef<HTMLElement>(null);

  const getVariantClasses = () => {
    const baseClasses = {
      default: "flex",
      tabs: "flex border-b border-gray-200",
      pills: "flex space-x-2",
      sidebar: "flex flex-col space-y-1",
    };

    const orientationClasses = {
      horizontal: "flex-row",
      vertical: "flex-col",
    };

    return cn(baseClasses[variant], orientationClasses[orientation], className);
  };

  const getItemClasses = (item: NavItem, isActive: boolean) => {
    const baseClasses = {
      default: cn(
        "inline-flex items-center px-3 py-2 text-sm font-medium rounded-md",
        "text-gray-600 hover:text-gray-900 hover:bg-gray-50",
        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
        "transition-colors duration-200"
      ),
      tabs: cn(
        "inline-flex items-center px-4 py-2 text-sm font-medium border-b-2",
        "text-gray-500 hover:text-gray-700 hover:border-gray-300",
        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
        "transition-colors duration-200"
      ),
      pills: cn(
        "inline-flex items-center px-3 py-2 text-sm font-medium rounded-full",
        "text-gray-600 hover:text-gray-900 hover:bg-gray-100",
        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
        "transition-colors duration-200"
      ),
      sidebar: cn(
        "flex items-center px-3 py-2 text-sm font-medium rounded-md",
        "text-gray-700 hover:text-gray-900 hover:bg-gray-50",
        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
        "transition-colors duration-200"
      ),
    };

    const activeClasses = {
      default: cn("bg-blue-50 text-blue-700", activeClassName),
      tabs: cn("border-blue-500 text-blue-600", activeClassName),
      pills: cn("bg-blue-100 text-blue-700", activeClassName),
      sidebar: cn("bg-blue-50 text-blue-700", activeClassName),
    };

    const sizeClasses = {
      sm: "text-xs px-2 py-1",
      md: "text-sm px-3 py-2",
      lg: "text-base px-4 py-3",
    };

    return cn(
      baseClasses[variant],
      sizeClasses[size],
      isActive && activeClasses[variant],
      item.disabled && "opacity-50 cursor-not-allowed pointer-events-none",
      itemClassName
    );
  };

  const isItemActive = (item: NavItem) => {
    if (item.active !== undefined) return item.active;
    return pathname === item.href || pathname?.startsWith(item.href + "/");
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (!isKeyboardEvent(event)) return;

    const focusableItems = Array.from(
      navRef.current?.querySelectorAll('[role="menuitem"]:not([disabled])') ||
        []
    ) as HTMLElement[];

    let newIndex = index;

    switch (event.key) {
      case KEY_CODES.ARROW_UP:
      case KEY_CODES.ARROW_LEFT:
        event.preventDefault();
        newIndex = index > 0 ? index - 1 : focusableItems.length - 1;
        focusableItems[newIndex]?.focus();
        break;
      case KEY_CODES.ARROW_DOWN:
      case KEY_CODES.ARROW_RIGHT:
        event.preventDefault();
        newIndex = index < focusableItems.length - 1 ? index + 1 : 0;
        focusableItems[newIndex]?.focus();
        break;
      case KEY_CODES.HOME:
        event.preventDefault();
        focusableItems[0]?.focus();
        break;
      case KEY_CODES.END:
        event.preventDefault();
        focusableItems[focusableItems.length - 1]?.focus();
        break;
    }
  };

  const handleItemClick = (item: NavItem, index: number) => {
    if (item.disabled) return;
    setActiveIndex(index);
    onItemClick?.(item);
  };

  const renderNavItem = (item: NavItem, index: number, level = 0) => {
    const isActive = isItemActive(item);
    const hasChildren = item.children && item.children.length > 0;

    const content = (
      <>
        {item.icon && <span className='mr-2 h-4 w-4'>{item.icon}</span>}
        <span className='flex-1'>{item.label}</span>
        {item.badge && (
          <span className='ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800'>
            {item.badge}
          </span>
        )}
        {hasChildren && (
          <svg
            className='ml-2 h-4 w-4'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M19 9l-7 7-7-7'
            />
          </svg>
        )}
      </>
    );

    const itemProps = {
      role: ROLES.MENU_ITEM,
      tabIndex: 0,
      "aria-current": isActive ? "page" : undefined,
      "aria-disabled": item.disabled,
      "aria-expanded": hasChildren ? isActive : undefined,
      title: item.tooltip,
      onKeyDown: (e: React.KeyboardEvent) => {
        handleKeyDown(e, index);
        if (isActivationKey(e.key)) {
          e.preventDefault();
          handleItemClick(item, index);
        }
      },
      onClick: () => handleItemClick(item, index),
      className: getItemClasses(item, isActive),
    };

    if (item.external) {
      return (
        <a
          key={item.href}
          href={item.href}
          target='_blank'
          rel='noopener noreferrer'
          {...itemProps}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        {...itemProps}
      >
        {content}
      </Link>
    );
  };

  return (
    <nav
      ref={navRef}
      role={ROLES.NAVIGATION}
      aria-label={ariaLabel}
      className={getVariantClasses()}
    >
      {items.map((item, index) => renderNavItem(item, index))}
    </nav>
  );
};

export interface BreadcrumbItem {
  href: string;
  label: string;
  icon?: React.ReactNode;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  className?: string;
  itemClassName?: string;
  separatorClassName?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  separator = (
    <svg
      className='h-4 w-4 text-gray-400'
      fill='currentColor'
      viewBox='0 0 20 20'
    >
      <path
        fillRule='evenodd'
        d='M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z'
        clipRule='evenodd'
      />
    </svg>
  ),
  className,
  itemClassName,
  separatorClassName,
}) => {
  if (items.length === 0) return null;

  return (
    <nav
      role={ROLES.NAVIGATION}
      aria-label='Breadcrumb'
      className={cn("flex items-center space-x-2 text-sm", className)}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isFirst = index === 0;

        return (
          <React.Fragment key={item.href}>
            {index > 0 && (
              <span
                role='separator'
                aria-hidden='true'
                className={cn("flex items-center", separatorClassName)}
              >
                {separator}
              </span>
            )}
            <Link
              href={item.href}
              className={cn(
                "flex items-center space-x-1",
                isLast
                  ? "text-gray-900 font-medium"
                  : "text-gray-500 hover:text-gray-700",
                "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded",
                itemClassName
              )}
              aria-current={isLast ? "page" : undefined}
            >
              {item.icon && <span className='h-4 w-4'>{item.icon}</span>}
              <span>{item.label}</span>
            </Link>
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export interface PaginationNavProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showFirstLast?: boolean;
  showPrevNext?: boolean;
  maxPageButtons?: number;
  className?: string;
  buttonClassName?: string;
  activeClassName?: string;
}

export const PaginationNav: React.FC<PaginationNavProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  showFirstLast = true,
  showPrevNext = true,
  maxPageButtons = 5,
  className,
  buttonClassName,
  activeClassName = "bg-blue-600 text-white",
}) => {
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const half = Math.floor(maxPageButtons / 2);

    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, currentPage + half);

    if (currentPage <= half) {
      end = Math.min(totalPages, maxPageButtons);
    }

    if (currentPage + half >= totalPages) {
      start = Math.max(1, totalPages - maxPageButtons + 1);
    }

    if (start > 1) {
      pages.push(1);
      if (start > 2) pages.push("...");
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < totalPages) {
      if (end < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }

    return pages;
  };

  const renderPageButton = (
    page: number | string,
    isActive: boolean = false
  ) => {
    if (page === "...") {
      return (
        <span
          key={page}
          className='px-3 py-2 text-sm font-medium text-gray-700'
          aria-hidden='true'
        >
          {page}
        </span>
      );
    }

    const pageNumber = page as number;
    const isDisabled = pageNumber === currentPage;

    return (
      <button
        key={pageNumber}
        onClick={() => onPageChange(pageNumber)}
        disabled={isDisabled}
        className={cn(
          "px-3 py-2 text-sm font-medium rounded-md",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          isActive
            ? activeClassName
            : "text-gray-700 hover:bg-gray-50 border border-gray-300",
          buttonClassName
        )}
        aria-current={isActive ? "page" : undefined}
        aria-label={`Go to page ${pageNumber}`}
      >
        {pageNumber}
      </button>
    );
  };

  const pages = getPageNumbers();

  return (
    <nav
      role={ROLES.NAVIGATION}
      aria-label='Pagination'
      className={cn("flex items-center justify-between", className)}
    >
      <div className='flex items-center space-x-1'>
        {showFirstLast && (
          <button
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            className={cn(
              "px-3 py-2 text-sm font-medium rounded-md",
              "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "text-gray-700 hover:bg-gray-50 border border-gray-300",
              buttonClassName
            )}
            aria-label='Go to first page'
          >
            First
          </button>
        )}

        {showPrevNext && (
          <button
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={cn(
              "px-3 py-2 text-sm font-medium rounded-md",
              "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "text-gray-700 hover:bg-gray-50 border border-gray-300",
              buttonClassName
            )}
            aria-label='Go to previous page'
          >
            Previous
          </button>
        )}
      </div>

      <div className='flex items-center space-x-1'>
        {pages.map((page) => renderPageButton(page, page === currentPage))}
      </div>

      <div className='flex items-center space-x-1'>
        {showPrevNext && (
          <button
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={cn(
              "px-3 py-2 text-sm font-medium rounded-md",
              "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "text-gray-700 hover:bg-gray-50 border border-gray-300",
              buttonClassName
            )}
            aria-label='Go to next page'
          >
            Next
          </button>
        )}

        {showFirstLast && (
          <button
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            className={cn(
              "px-3 py-2 text-sm font-medium rounded-md",
              "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "text-gray-700 hover:bg-gray-50 border border-gray-300",
              buttonClassName
            )}
            aria-label='Go to last page'
          >
            Last
          </button>
        )}
      </div>
    </nav>
  );
};
