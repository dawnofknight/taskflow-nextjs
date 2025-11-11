import { useEffect } from "react";
import { useTasks } from "@/lib/services/tasks-context";
import { useAuth } from "@/lib/services/auth-context";
import { useDebounce } from "./index";

// Hook for managing tasks with automatic data fetching
export function useTaskManager(options?: {
  autoFetch?: boolean;
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { state, fetchTasks, fetchStats, setFilters, setPage } = useTasks();
  const { state: authState } = useAuth();

  // Debounce search to avoid too many API calls
  const debouncedSearch = useDebounce(options?.search || "", 500);

  // Set filters when options change
  useEffect(() => {
    if (options) {
      setFilters({
        status: options.status,
        search: debouncedSearch,
        sortBy: options.sortBy,
        sortOrder: options.sortOrder,
      });
    }
  }, [
    options?.status,
    debouncedSearch,
    options?.sortBy,
    options?.sortOrder,
    setFilters,
  ]);

  // Set page when page option changes
  useEffect(() => {
    if (options?.page) {
      setPage(options.page);
    }
  }, [options?.page, setPage]);

  // Auto-fetch tasks when authenticated
  useEffect(() => {
    if (authState.isAuthenticated && options?.autoFetch !== false) {
      fetchTasks();
    }
  }, [authState.isAuthenticated, fetchTasks, options?.autoFetch]);

  // Auto-fetch stats when authenticated
  useEffect(() => {
    if (authState.isAuthenticated) {
      fetchStats();
    }
  }, [authState.isAuthenticated, fetchStats]);

  return {
    // State
    tasks: state.tasks,
    currentTask: state.currentTask,
    stats: state.stats,
    isLoading: state.isLoading,
    error: state.error,

    // Pagination
    pagination: state.pagination,

    // Actions
    fetchTasks,
    fetchStats,
    setFilters,
    setPage,
    clearError: state.clearError,
  };
}

// Hook for managing a single task
export function useSingleTask(
  taskId: string,
  options?: { autoFetch?: boolean }
) {
  const { state, fetchTask, clearCurrentTask } = useTasks();

  // Auto-fetch task when ID changes
  useEffect(() => {
    if (taskId && options?.autoFetch !== false) {
      fetchTask(taskId);
    }
  }, [taskId, fetchTask, options?.autoFetch]);

  // Clear current task when component unmounts
  useEffect(() => {
    return () => {
      clearCurrentTask();
    };
  }, [clearCurrentTask]);

  return {
    task: state.currentTask,
    isLoading: state.isLoading,
    error: state.error,
    fetchTask,
    clearCurrentTask,
  };
}

// Hook for managing task statistics
export function useTaskStats(options?: { autoFetch?: boolean }) {
  const { stats, fetchStats, isLoading, error } = useTaskManager(options);

  return {
    stats,
    isLoading,
    error,
    fetchStats,
  };
}

// Hook for managing task filters
export function useTaskFilters() {
  const { filters, setFilters } = useTaskManager();

  const updateFilter = (key: string, value: string | undefined) => {
    setFilters({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    setFilters({});
  };

  return {
    filters,
    updateFilter,
    clearFilters,
  };
}
