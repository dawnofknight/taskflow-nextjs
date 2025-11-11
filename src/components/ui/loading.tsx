import * as React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  circle?: boolean;
  animated?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  width,
  height,
  circle = false,
  animated = true,
}) => {
  const style: React.CSSProperties = {};

  if (width) style.width = typeof width === "number" ? `${width}px` : width;
  if (height)
    style.height = typeof height === "number" ? `${height}px` : height;

  return (
    <div
      className={cn(
        "bg-gray-200",
        circle && "rounded-full",
        !circle && "rounded-md",
        animated && "animate-pulse",
        className
      )}
      style={style}
      aria-hidden='true'
    />
  );
};

export interface SkeletonTextProps {
  lines?: number;
  width?: string | number | (string | number)[];
  animated?: boolean;
  className?: string;
}

export const SkeletonText: React.FC<SkeletonTextProps> = ({
  lines = 3,
  width = "100%",
  animated = true,
  className,
}) => {
  const widths = Array.isArray(width) ? width : Array(lines).fill(width);

  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          height={16}
          width={widths[index] || widths[widths.length - 1]}
          animated={animated}
        />
      ))}
    </div>
  );
};

export interface SkeletonCardProps {
  animated?: boolean;
  className?: string;
  showHeader?: boolean;
  showFooter?: boolean;
  lines?: number;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  animated = true,
  className,
  showHeader = true,
  showFooter = false,
  lines = 3,
}) => {
  return (
    <div
      className={cn(
        "bg-white rounded-lg shadow-sm border border-gray-200 p-6",
        className
      )}
    >
      {showHeader && (
        <div className='mb-4'>
          <Skeleton
            width='60%'
            height={20}
            animated={animated}
          />
          <Skeleton
            width='40%'
            height={16}
            animated={animated}
            className='mt-2'
          />
        </div>
      )}

      <SkeletonText
        lines={lines}
        animated={animated}
      />

      {showFooter && (
        <div className='mt-4 pt-4 border-t border-gray-200'>
          <div className='flex justify-between'>
            <Skeleton
              width={80}
              height={32}
              animated={animated}
            />
            <Skeleton
              width={80}
              height={32}
              animated={animated}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export interface SkeletonTableProps {
  rows?: number;
  cols?: number;
  animated?: boolean;
  className?: string;
  showHeader?: boolean;
}

export const SkeletonTable: React.FC<SkeletonTableProps> = ({
  rows = 5,
  cols = 4,
  animated = true,
  className,
  showHeader = true,
}) => {
  return (
    <div
      className={cn(
        "bg-white rounded-lg shadow-sm border border-gray-200",
        className
      )}
    >
      {showHeader && (
        <div className='px-6 py-4 border-b border-gray-200'>
          <div className='flex space-x-4'>
            {Array.from({ length: cols }).map((_, index) => (
              <Skeleton
                key={index}
                width={`${100 / cols}%`}
                height={16}
                animated={animated}
              />
            ))}
          </div>
        </div>
      )}

      <div className='divide-y divide-gray-200'>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className='px-6 py-4'
          >
            <div className='flex space-x-4'>
              {Array.from({ length: cols }).map((_, colIndex) => (
                <Skeleton
                  key={colIndex}
                  width={`${100 / cols}%`}
                  height={16}
                  animated={animated}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export interface SkeletonListProps {
  items?: number;
  animated?: boolean;
  className?: string;
  showAvatar?: boolean;
  showActions?: boolean;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  items = 5,
  animated = true,
  className,
  showAvatar = true,
  showActions = true,
}) => {
  return (
    <div className={cn("space-y-4", className)}>
      {Array.from({ length: items }).map((_, index) => (
        <div
          key={index}
          className='flex items-center space-x-4'
        >
          {showAvatar && (
            <Skeleton
              width={40}
              height={40}
              circle
              animated={animated}
            />
          )}

          <div className='flex-1 space-y-2'>
            <Skeleton
              width='60%'
              height={16}
              animated={animated}
            />
            <Skeleton
              width='40%'
              height={12}
              animated={animated}
            />
          </div>

          {showActions && (
            <div className='flex space-x-2'>
              <Skeleton
                width={60}
                height={32}
                animated={animated}
              />
              <Skeleton
                width={60}
                height={32}
                animated={animated}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export interface LoadingSpinnerProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "primary" | "secondary" | "success" | "warning" | "error" | "white";
  className?: string;
  label?: string;
  fullscreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  color = "primary",
  className,
  label,
  fullscreen = false,
}) => {
  const sizeClasses = {
    xs: "h-4 w-4",
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-12 w-12",
    xl: "h-16 w-16",
  };

  const colorClasses = {
    primary: "text-blue-600",
    secondary: "text-gray-600",
    success: "text-green-600",
    warning: "text-yellow-600",
    error: "text-red-600",
    white: "text-white",
  };

  const spinner = (
    <div
      className={cn(
        "animate-spin",
        sizeClasses[size],
        colorClasses[color],
        className
      )}
      role='status'
      aria-label={label || "Loading"}
    >
      <svg
        className='h-full w-full'
        xmlns='http://www.w3.org/2000/svg'
        fill='none'
        viewBox='0 0 24 24'
      >
        <circle
          className='opacity-25'
          cx='12'
          cy='12'
          r='10'
          stroke='currentColor'
          strokeWidth='4'
        />
        <path
          className='opacity-75'
          fill='currentColor'
          d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
        />
      </svg>
    </div>
  );

  if (fullscreen) {
    return (
      <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
        <div className='text-center'>
          {spinner}
          {label && <p className='mt-2 text-white text-sm'>{label}</p>}
        </div>
      </div>
    );
  }

  if (label) {
    return (
      <div className='flex items-center space-x-2'>
        {spinner}
        <span className='text-sm text-gray-600'>{label}</span>
      </div>
    );
  }

  return spinner;
};

export interface LoadingDotsProps {
  size?: "xs" | "sm" | "md" | "lg";
  color?: "primary" | "secondary" | "success" | "warning" | "error" | "white";
  className?: string;
}

export const LoadingDots: React.FC<LoadingDotsProps> = ({
  size = "md",
  color = "primary",
  className,
}) => {
  const sizeClasses = {
    xs: "w-1 h-1",
    sm: "w-1.5 h-1.5",
    md: "w-2 h-2",
    lg: "w-3 h-3",
  };

  const colorClasses = {
    primary: "bg-blue-600",
    secondary: "bg-gray-600",
    success: "bg-green-600",
    warning: "bg-yellow-600",
    error: "bg-red-600",
    white: "bg-white",
  };

  return (
    <div
      className={cn("flex space-x-1", className)}
      aria-label='Loading'
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className={cn(
            sizeClasses[size],
            colorClasses[color],
            "rounded-full animate-bounce"
          )}
          style={{
            animationDelay: `${index * 0.1}s`,
            animationDuration: "1s",
          }}
        />
      ))}
    </div>
  );
};

export interface LoadingProgressProps {
  progress?: number;
  color?: "primary" | "secondary" | "success" | "warning" | "error";
  size?: "sm" | "md" | "lg";
  className?: string;
  showPercentage?: boolean;
  label?: string;
}

export const LoadingProgress: React.FC<LoadingProgressProps> = ({
  progress = 0,
  color = "primary",
  size = "md",
  className,
  showPercentage = true,
  label,
}) => {
  const sizeClasses = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4",
  };

  const colorClasses = {
    primary: "bg-blue-600",
    secondary: "bg-gray-600",
    success: "bg-green-600",
    warning: "bg-yellow-600",
    error: "bg-red-600",
  };

  const progressPercentage = Math.min(100, Math.max(0, progress));

  return (
    <div className={cn("w-full", className)}>
      {(label || showPercentage) && (
        <div className='flex justify-between text-sm text-gray-600 mb-1'>
          <span>{label}</span>
          {showPercentage && <span>{progressPercentage}%</span>}
        </div>
      )}
      <div
        className={cn(
          "w-full bg-gray-200 rounded-full overflow-hidden",
          sizeClasses[size]
        )}
        role='progressbar'
        aria-valuenow={progressPercentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            "h-full transition-all duration-300 ease-out",
            colorClasses[color]
          )}
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
};
