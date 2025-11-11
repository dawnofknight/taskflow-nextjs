import * as React from "react";
import { cn } from "@/lib/utils";
import {
  ROLES,
  getFocusableElements,
  focusFirstElement,
} from "@/lib/utils/accessibility";
import { Pagination, PaginationProps } from "./pagination";

export interface TableColumn<T = any> {
  key: string;
  header: string;
  accessor?: (row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string | number;
  align?: "left" | "center" | "right";
  className?: string;
  headerClassName?: string;
}

export interface TableProps<T = any> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor?: (row: T) => string;
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  headerClassName?: string;
  rowClassName?: string;
  cellClassName?: string;
  striped?: boolean;
  bordered?: boolean;
  hoverable?: boolean;
  sortable?: boolean;
  onSort?: (column: string, direction: "asc" | "desc") => void;
  defaultSort?: { column: string; direction: "asc" | "desc" };
  selectable?: boolean;
  selectedRows?: string[];
  onRowSelect?: (rowId: string, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onRowClick?: (row: T) => void;
  pagination?: PaginationProps;
  responsive?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
}

export const Table = <T extends any>({
  data,
  columns,
  keyExtractor,
  loading = false,
  emptyMessage = "No data available",
  className,
  headerClassName,
  rowClassName,
  cellClassName,
  striped = false,
  bordered = false,
  hoverable = true,
  sortable = false,
  onSort,
  defaultSort,
  selectable = false,
  selectedRows = [],
  onRowSelect,
  onSelectAll,
  onRowClick,
  pagination,
  responsive = true,
  ariaLabel = "Data table",
  ariaLabelledBy,
}: TableProps<T>) => {
  const [sortColumn, setSortColumn] = React.useState<string | null>(
    defaultSort?.column || null
  );
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">(
    defaultSort?.direction || "asc"
  );
  const tableRef = React.useRef<HTMLTableElement>(null);

  const handleSort = (column: TableColumn<T>) => {
    if (!sortable || !column.sortable) return;

    const newDirection =
      sortColumn === column.key && sortDirection === "asc" ? "desc" : "asc";
    setSortColumn(column.key);
    setSortDirection(newDirection);
    onSort?.(column.key, newDirection);
  };

  const handleRowSelect = (
    rowId: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    onRowSelect?.(rowId, event.target.checked);
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSelectAll?.(event.target.checked);
  };

  const handleRowClick = (row: T, event: React.MouseEvent) => {
    if (onRowClick && !selectable) {
      onRowClick(row);
    }
  };

  const handleRowKeyDown = (row: T, event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRowClick?.(row);
    }
  };

  const getRowId = (row: T, index: number): string => {
    return keyExtractor ? keyExtractor(row) : `row-${index}`;
  };

  const isRowSelected = (row: T, index: number): boolean => {
    const rowId = getRowId(row, index);
    return selectedRows.includes(rowId);
  };

  const renderHeader = () => (
    <thead className={cn("bg-gray-50", headerClassName)}>
      <tr>
        {selectable && (
          <th
            scope='col'
            className={cn(
              "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider",
              "w-12"
            )}
          >
            <input
              type='checkbox'
              checked={selectedRows.length === data.length && data.length > 0}
              onChange={handleSelectAll}
              className='rounded border-gray-300 text-primary focus:ring-primary'
              aria-label='Select all rows'
            />
          </th>
        )}
        {columns.map((column) => (
          <th
            key={column.key}
            scope='col'
            className={cn(
              "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider",
              column.sortable &&
                sortable &&
                "cursor-pointer select-none hover:bg-gray-100",
              column.align === "center" && "text-center",
              column.align === "right" && "text-right",
              column.headerClassName
            )}
            style={{ width: column.width }}
            onClick={() => handleSort(column)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSort(column);
              }
            }}
            tabIndex={column.sortable && sortable ? 0 : -1}
            aria-sort={
              sortColumn === column.key
                ? sortDirection === "asc"
                  ? "ascending"
                  : "descending"
                : "none"
            }
          >
            <div
              className={cn(
                "flex items-center",
                column.align === "right" && "justify-end"
              )}
            >
              {column.header}
              {column.sortable && sortable && (
                <span className='ml-1 flex-none'>
                  {sortColumn === column.key ? (
                    sortDirection === "asc" ? (
                      <SortAscIcon className='h-4 w-4' />
                    ) : (
                      <SortDescIcon className='h-4 w-4' />
                    )
                  ) : (
                    <SortIcon className='h-4 w-4 opacity-30' />
                  )}
                </span>
              )}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );

  const renderBody = () => {
    if (loading) {
      return (
        <tbody>
          <tr>
            <td
              colSpan={columns.length + (selectable ? 1 : 0)}
              className='px-6 py-12 text-center text-gray-500'
            >
              <div className='flex items-center justify-center'>
                <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
                <span className='ml-3'>Loading...</span>
              </div>
            </td>
          </tr>
        </tbody>
      );
    }

    if (data.length === 0) {
      return (
        <tbody>
          <tr>
            <td
              colSpan={columns.length + (selectable ? 1 : 0)}
              className='px-6 py-12 text-center text-gray-500'
            >
              {emptyMessage}
            </td>
          </tr>
        </tbody>
      );
    }

    return (
      <tbody className='bg-white divide-y divide-gray-200'>
        {data.map((row, index) => {
          const rowId = getRowId(row, index);
          const isSelected = isRowSelected(row, index);

          return (
            <tr
              key={rowId}
              className={cn(
                striped && index % 2 === 0 && "bg-gray-50",
                hoverable && "hover:bg-gray-50 cursor-pointer",
                isSelected && "bg-primary bg-opacity-5",
                onRowClick && "cursor-pointer",
                rowClassName
              )}
              onClick={(e) => handleRowClick(row, e)}
              onKeyDown={(e) => handleRowKeyDown(row, e)}
              tabIndex={onRowClick ? 0 : -1}
              aria-selected={isSelected}
            >
              {selectable && (
                <td className='px-6 py-4 whitespace-nowrap'>
                  <input
                    type='checkbox'
                    checked={isSelected}
                    onChange={(e) => handleRowSelect(rowId, e)}
                    onClick={(e) => e.stopPropagation()}
                    className='rounded border-gray-300 text-primary focus:ring-primary'
                    aria-label={`Select row ${index + 1}`}
                  />
                </td>
              )}
              {columns.map((column) => (
                <td
                  key={`${rowId}-${column.key}`}
                  className={cn(
                    "px-6 py-4 whitespace-nowrap text-sm text-gray-900",
                    column.align === "center" && "text-center",
                    column.align === "right" && "text-right",
                    column.className,
                    cellClassName
                  )}
                >
                  {column.accessor
                    ? column.accessor(row)
                    : (row as any)[column.key]}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    );
  };

  const tableClassName = cn(
    "min-w-full divide-y divide-gray-200",
    bordered && "border border-gray-200 rounded-lg",
    responsive && "block overflow-x-auto",
    className
  );

  return (
    <div className='space-y-4'>
      <div className={cn("shadow overflow-hidden", responsive && "rounded-lg")}>
        <table
          ref={tableRef}
          className={tableClassName}
          role={ROLES.TABLE}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
        >
          {renderHeader()}
          {renderBody()}
        </table>
      </div>

      {pagination && (
        <div className='flex justify-center'>
          <Pagination {...pagination} />
        </div>
      )}
    </div>
  );
};

// Icon components
const SortIcon = ({ className }: { className?: string }) => (
  <svg
    className={cn("h-4 w-4", className)}
    fill='none'
    stroke='currentColor'
    viewBox='0 0 24 24'
  >
    <path
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      d='M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4'
    />
  </svg>
);

const SortAscIcon = ({ className }: { className?: string }) => (
  <svg
    className={cn("h-4 w-4", className)}
    fill='none'
    stroke='currentColor'
    viewBox='0 0 24 24'
  >
    <path
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      d='M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12'
    />
  </svg>
);

const SortDescIcon = ({ className }: { className?: string }) => (
  <svg
    className={cn("h-4 w-4", className)}
    fill='none'
    stroke='currentColor'
    viewBox='0 0 24 24'
  >
    <path
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      d='M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4'
    />
  </svg>
);
