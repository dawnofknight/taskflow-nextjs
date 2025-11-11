"use client";
// Responsive design utilities and breakpoints

export const BREAKPOINTS = {
  xs: "320px",
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
} as const;

export const MEDIA_QUERIES = {
  xs: `@media (min-width: ${BREAKPOINTS.xs})`,
  sm: `@media (min-width: ${BREAKPOINTS.sm})`,
  md: `@media (min-width: ${BREAKPOINTS.md})`,
  lg: `@media (min-width: ${BREAKPOINTS.lg})`,
  xl: `@media (min-width: ${BREAKPOINTS.xl})`,
  "2xl": `@media (min-width: ${BREAKPOINTS["2xl"]})`,
} as const;

// Tailwind CSS breakpoint classes
export const RESPONSIVE_CLASSES = {
  // Container widths
  container: {
    xs: "w-full px-4",
    sm: "w-full px-4",
    md: "w-full px-6",
    lg: "max-w-7xl mx-auto px-6",
    xl: "max-w-7xl mx-auto px-8",
  },

  // Grid layouts
  grid: {
    mobile: "grid-cols-1",
    tablet: "sm:grid-cols-2",
    desktop: "lg:grid-cols-3",
    large: "xl:grid-cols-4",
  },

  // Form layouts
  form: {
    mobile: "space-y-4",
    tablet: "sm:space-y-6",
    desktop: "lg:space-y-8",
  },

  // Card layouts
  card: {
    mobile: "p-4 rounded-lg",
    tablet: "sm:p-6",
    desktop: "lg:p-8",
  },

  // Button sizes
  button: {
    mobile: "px-4 py-2 text-sm",
    tablet: "sm:px-6 sm:py-3 sm:text-base",
    desktop: "lg:px-8 lg:py-4 lg:text-lg",
  },

  // Typography
  typography: {
    heading: {
      mobile: "text-2xl",
      tablet: "sm:text-3xl",
      desktop: "lg:text-4xl",
    },
    subheading: {
      mobile: "text-lg",
      tablet: "sm:text-xl",
      desktop: "lg:text-2xl",
    },
    body: {
      mobile: "text-sm",
      tablet: "sm:text-base",
      desktop: "lg:text-lg",
    },
    caption: {
      mobile: "text-xs",
      tablet: "sm:text-sm",
      desktop: "lg:text-base",
    },
  },

  // Spacing
  spacing: {
    section: {
      mobile: "py-8",
      tablet: "sm:py-12",
      desktop: "lg:py-16",
    },
    component: {
      mobile: "mb-4",
      tablet: "sm:mb-6",
      desktop: "lg:mb-8",
    },
  },
} as const;

// Hook for detecting current breakpoint
export function useBreakpoint() {
  const [breakpoint, setBreakpoint] = useState("xs");

  useEffect(() => {
    const checkBreakpoint = () => {
      const width = window.innerWidth;

      if (width >= 1536) setBreakpoint("2xl");
      else if (width >= 1280) setBreakpoint("xl");
      else if (width >= 1024) setBreakpoint("lg");
      else if (width >= 768) setBreakpoint("md");
      else if (width >= 640) setBreakpoint("sm");
      else setBreakpoint("xs");
    };

    checkBreakpoint();
    window.addEventListener("resize", checkBreakpoint);

    return () => window.removeEventListener("resize", checkBreakpoint);
  }, []);

  return breakpoint;
}

// Hook for detecting mobile devices
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return isMobile;
}

// Hook for detecting tablet devices
export function useIsTablet() {
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const checkTablet = () => {
      const width = window.innerWidth;
      setIsTablet(width >= 768 && width < 1024);
    };

    checkTablet();
    window.addEventListener("resize", checkTablet);

    return () => window.removeEventListener("resize", checkTablet);
  }, []);

  return isTablet;
}

// Hook for detecting desktop
export function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    checkDesktop();
    window.addEventListener("resize", checkDesktop);

    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  return isDesktop;
}

// Utility functions for responsive design
export function getResponsiveClass(
  baseClass: string,
  responsiveMap: Record<string, string>
) {
  return Object.entries(responsiveMap)
    .map(([breakpoint, className]) => {
      if (breakpoint === "xs") return className;
      return `${
        RESPONSIVE_CLASSES.container[
          breakpoint as keyof typeof RESPONSIVE_CLASSES.container
        ].split(" ")[0]
      }:${className}`;
    })
    .join(" ");
}

export function getContainerClass() {
  return "w-full px-4 sm:px-6 lg:max-w-7xl lg:mx-auto lg:px-8";
}

export function getGridClass(cols: number) {
  const gridMap: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
    6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6",
  };

  return gridMap[cols] || gridMap[1];
}

export function getStackClass(
  spacing: "tight" | "normal" | "loose" = "normal"
) {
  const spacingMap = {
    tight: "space-y-2 sm:space-y-3 lg:space-y-4",
    normal: "space-y-4 sm:space-y-6 lg:space-y-8",
    loose: "space-y-6 sm:space-y-8 lg:space-y-12",
  };

  return spacingMap[spacing];
}

export function getCardClass(padding: "small" | "medium" | "large" = "medium") {
  const baseClass = "bg-white rounded-lg shadow-sm border border-gray-200";
  const paddingMap = {
    small: "p-3 sm:p-4 lg:p-5",
    medium: "p-4 sm:p-6 lg:p-8",
    large: "p-6 sm:p-8 lg:p-10",
  };

  return `${baseClass} ${paddingMap[padding]}`;
}

export function getButtonClass(size: "small" | "medium" | "large" = "medium") {
  const baseClass =
    "inline-flex items-center justify-center font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";
  const sizeMap = {
    small: "px-3 py-2 text-sm",
    medium: "px-4 py-2 text-sm sm:px-6 sm:py-3 sm:text-base",
    large: "px-6 py-3 text-base sm:px-8 sm:py-4 sm:text-lg",
  };

  return `${baseClass} ${sizeMap[size]}`;
}

// Responsive typography utilities
export function getHeadingClass(level: 1 | 2 | 3 | 4 | 5 | 6 = 1) {
  const sizeMap = {
    1: "text-3xl sm:text-4xl lg:text-5xl",
    2: "text-2xl sm:text-3xl lg:text-4xl",
    3: "text-xl sm:text-2xl lg:text-3xl",
    4: "text-lg sm:text-xl lg:text-2xl",
    5: "text-base sm:text-lg lg:text-xl",
    6: "text-sm sm:text-base lg:text-lg",
  };

  return `${sizeMap[level]} font-bold tracking-tight`;
}

export function getTextClass(size: "small" | "medium" | "large" = "medium") {
  const sizeMap = {
    small: "text-sm sm:text-sm lg:text-base",
    medium: "text-base sm:text-base lg:text-lg",
    large: "text-lg sm:text-lg lg:text-xl",
  };

  return sizeMap[size];
}

// Responsive spacing utilities
export function getSectionSpacing(
  size: "small" | "medium" | "large" = "medium"
) {
  const spacingMap = {
    small: "py-6 sm:py-8 lg:py-12",
    medium: "py-8 sm:py-12 lg:py-16",
    large: "py-12 sm:py-16 lg:py-24",
  };

  return spacingMap[size];
}

export function getComponentSpacing(
  size: "small" | "medium" | "large" = "medium"
) {
  const spacingMap = {
    small: "mb-2 sm:mb-3 lg:mb-4",
    medium: "mb-4 sm:mb-6 lg:mb-8",
    large: "mb-6 sm:mb-8 lg:mb-12",
  };

  return spacingMap[size];
}

// Import React hooks at the end to avoid circular dependencies
import { useState, useEffect } from "react";
