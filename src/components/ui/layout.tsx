"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ROLES } from "@/lib/utils/accessibility";
import {
  getResponsiveClass,
  getContainerClass,
  getSectionSpacing,
} from "@/lib/utils/responsive";

export interface ContainerProps {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  className?: string;
  as?: React.ElementType;
  center?: boolean;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  size = "lg",
  className,
  as: Component = "div",
  center = true,
}) => {
  return (
    <Component
      className={cn([getContainerClass(size), center && "mx-auto", className])}
    >
      {children}
    </Component>
  );
};

export interface SectionProps {
  children: React.ReactNode;
  spacing?: "none" | "sm" | "md" | "lg" | "xl";
  className?: string;
  as?: React.ElementType;
  background?: "white" | "gray" | "dark" | "primary" | "secondary";
  border?: boolean;
}

export const Section: React.FC<SectionProps> = ({
  children,
  spacing = "lg",
  className,
  as: Component = "section",
  background = "white",
  border = false,
}) => {
  const backgroundClasses = {
    white: "bg-white",
    gray: "bg-gray-50",
    dark: "bg-gray-900 text-white",
    primary: "bg-blue-50",
    secondary: "bg-green-50",
  };

  return (
    <Component
      className={cn(
        getSectionSpacing(spacing),
        backgroundClasses[background],
        border && "border-t border-gray-200",
        className
      )}
    >
      {children}
    </Component>
  );
};

export interface GridProps {
  children: React.ReactNode;
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 12;
  gap?: "none" | "sm" | "md" | "lg" | "xl";
  className?: string;
  responsive?: boolean;
}

export const Grid: React.FC<GridProps> = ({
  children,
  cols = 1,
  gap = "md",
  className,
  responsive = true,
}) => {
  const getGridCols = () => {
    const base = `grid-cols-${cols}`;
    if (!responsive) return base;

    const responsiveMap = {
      1: "grid-cols-1",
      2: "sm:grid-cols-2",
      3: "sm:grid-cols-2 lg:grid-cols-3",
      4: "sm:grid-cols-2 lg:grid-cols-4",
      5: "sm:grid-cols-3 lg:grid-cols-5",
      6: "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
      12: "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-12",
    };

    return responsiveMap[cols] || base;
  };

  const getGapClass = () => {
    const gapMap = {
      none: "gap-0",
      sm: "gap-4",
      md: "gap-6",
      lg: "gap-8",
      xl: "gap-12",
    };
    return gapMap[gap];
  };

  return (
    <div className={cn("grid", getGridCols(), getGapClass(), className)}>
      {children}
    </div>
  );
};

export interface StackProps {
  children: React.ReactNode;
  direction?: "row" | "column";
  spacing?: "none" | "sm" | "md" | "lg" | "xl";
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between" | "around" | "evenly";
  className?: string;
  wrap?: boolean;
}

export const Stack: React.FC<StackProps> = ({
  children,
  direction = "column",
  spacing = "md",
  align = "stretch",
  justify = "start",
  className,
  wrap = false,
}) => {
  const getFlexClasses = () => {
    const directionClass = direction === "row" ? "flex-row" : "flex-col";
    const wrapClass = wrap ? "flex-wrap" : "";

    const alignMap = {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
    };

    const justifyMap = {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
      around: "justify-around",
      evenly: "justify-evenly",
    };

    const spacingMap = {
      none: "space-x-0 space-y-0",
      sm: direction === "row" ? "space-x-2" : "space-y-2",
      md: direction === "row" ? "space-x-4" : "space-y-4",
      lg: direction === "row" ? "space-x-6" : "space-y-6",
      xl: direction === "row" ? "space-x-8" : "space-y-8",
    };

    return cn(
      "flex",
      directionClass,
      wrapClass,
      alignMap[align],
      justifyMap[justify],
      spacingMap[spacing],
      className
    );
  };

  return <div className={getFlexClasses()}>{children}</div>;
};

export interface SidebarProps {
  children: React.ReactNode;
  side?: "left" | "right";
  width?: "sm" | "md" | "lg" | "xl";
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  className?: string;
  contentClassName?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  children,
  side = "left",
  width = "md",
  collapsible = false,
  defaultCollapsed = false,
  className,
  contentClassName,
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);

  const widthMap = {
    sm: "w-48",
    md: "w-64",
    lg: "w-80",
    xl: "w-96",
  };

  const collapsedWidth = collapsible ? "w-16" : widthMap[width];
  const actualWidth = isCollapsed ? collapsedWidth : widthMap[width];

  return (
    <div className={cn("flex h-full", className)}>
      <aside
        className={cn(
          actualWidth,
          "bg-white border-r border-gray-200",
          "transition-all duration-300 ease-in-out",
          "flex flex-col"
        )}
        role={ROLES.COMPLEMENTARY}
        aria-label='Sidebar'
      >
        {collapsible && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className='p-2 hover:bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
          >
            <svg
              className='h-5 w-5'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              {isCollapsed ? (
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M9 5l7 7-7 7'
                />
              ) : (
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M15 19l-7-7 7-7'
                />
              )}
            </svg>
          </button>
        )}
        <div className={cn("flex-1 overflow-y-auto", contentClassName)}>
          {children}
        </div>
      </aside>
    </div>
  );
};

export interface HeaderProps {
  children: React.ReactNode;
  sticky?: boolean;
  className?: string;
  background?: "white" | "transparent" | "dark" | "primary";
  shadow?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  children,
  sticky = false,
  className,
  background = "white",
  shadow = true,
}) => {
  const backgroundClasses = {
    white: "bg-white border-b border-gray-200",
    transparent: "bg-transparent",
    dark: "bg-gray-900 text-white",
    primary: "bg-blue-600 text-white",
  };

  return (
    <header
      className={cn(
        backgroundClasses[background],
        shadow && "shadow-sm",
        sticky && "sticky top-0 z-50",
        className
      )}
      role={ROLES.BANNER}
    >
      {children}
    </header>
  );
};

export interface FooterProps {
  children: React.ReactNode;
  className?: string;
  background?: "white" | "gray" | "dark" | "primary";
}

export const Footer: React.FC<FooterProps> = ({
  children,
  className,
  background = "gray",
}) => {
  const backgroundClasses = {
    white: "bg-white border-t border-gray-200",
    gray: "bg-gray-50",
    dark: "bg-gray-900 text-white",
    primary: "bg-blue-600 text-white",
  };

  return (
    <footer
      className={cn(backgroundClasses[background], className)}
      role={ROLES.CONTENT_INFO}
    >
      {children}
    </footer>
  );
};

export interface MainProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export const Main: React.FC<MainProps> = ({
  children,
  className,
  id = "main-content",
}) => {
  return (
    <main
      id={id}
      className={cn("flex-1", className)}
      role={ROLES.MAIN}
      tabIndex={-1}
    >
      {children}
    </main>
  );
};

export interface SkipLinkProps {
  targetId?: string;
  text?: string;
  className?: string;
}

export const SkipLink: React.FC<SkipLinkProps> = ({
  targetId = "main-content",
  text = "Skip to main content",
  className,
}) => {
  return (
    <a
      href={`#${targetId}`}
      className={cn(
        "sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4",
        "bg-blue-600 text-white px-4 py-2 rounded-md",
        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
        "z-50",
        className
      )}
    >
      {text}
    </a>
  );
};
