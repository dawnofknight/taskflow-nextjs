"use client";
import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  ReactNode,
} from "react";
import { tasksApi, ApiError } from "./api";

// Task types
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  userId: string;
  createdAt: string;
  updatedAt: string;
  changes?: TaskChange[];
}

export interface TaskChange {
  id: string;
  field: string;
  oldValue?: string;
  newValue?: string;
  changedBy: string;
  changedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  completionRate: number;
}

// Tasks state types
interface TasksState {
  tasks: Task[];
  currentTask: Task | null;
  stats: TaskStats | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    status?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  };
}

// Tasks actions
type TasksAction =
  | { type: "TASKS_START" }
  | {
      type: "TASKS_SUCCESS";
      payload: { tasks: Task[]; pagination: TasksState["pagination"] };
    }
  | { type: "TASKS_FAILURE"; payload: { error: string } }
  | { type: "TASK_START" }
  | { type: "TASK_SUCCESS"; payload: { task: Task } }
  | { type: "TASK_FAILURE"; payload: { error: string } }
  | { type: "TASK_CREATE_SUCCESS"; payload: { task: Task } }
  | { type: "TASK_UPDATE_SUCCESS"; payload: { task: Task } }
  | { type: "TASK_DELETE_SUCCESS"; payload: { taskId: string } }
  | { type: "STATS_SUCCESS"; payload: { stats: TaskStats } }
  | { type: "SET_FILTERS"; payload: TasksState["filters"] }
  | { type: "SET_PAGE"; payload: number }
  | { type: "CLEAR_ERROR" }
  | { type: "CLEAR_CURRENT_TASK" };

// Initial state
const initialState: TasksState = {
  tasks: [],
  currentTask: null,
  stats: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  filters: {},
};

// Tasks reducer
function tasksReducer(state: TasksState, action: TasksAction): TasksState {
  switch (action.type) {
    case "TASKS_START":
    case "TASK_START":
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case "TASKS_SUCCESS":
      return {
        ...state,
        tasks: action.payload.tasks,
        pagination: action.payload.pagination,
        isLoading: false,
        error: null,
      };
    case "TASKS_FAILURE":
    case "TASK_FAILURE":
      return {
        ...state,
        isLoading: false,
        error: action.payload.error,
      };
    case "TASK_SUCCESS":
      return {
        ...state,
        currentTask: action.payload.task,
        isLoading: false,
        error: null,
      };
    case "TASK_CREATE_SUCCESS":
      return {
        ...state,
        tasks: [action.payload.task, ...(state.tasks || [])],
        pagination: {
          ...state.pagination,
          total: state.pagination.total + 1,
          totalPages: Math.ceil(
            (state.pagination.total + 1) / state.pagination.limit
          ),
        },
        isLoading: false,
        error: null,
      };
    case "TASK_UPDATE_SUCCESS":
      return {
        ...state,
        tasks: (state.tasks || []).map((task) =>
          task.id === action.payload.task.id ? action.payload.task : task
        ),
        currentTask:
          state.currentTask?.id === action.payload.task.id
            ? action.payload.task
            : state.currentTask,
        isLoading: false,
        error: null,
      };
    case "TASK_DELETE_SUCCESS":
      return {
        ...state,
        tasks: (state.tasks || []).filter(
          (task) => task.id !== action.payload.taskId
        ),
        pagination: {
          ...state.pagination,
          total: state.pagination.total - 1,
          totalPages: Math.ceil(
            (state.pagination.total - 1) / state.pagination.limit
          ),
        },
        currentTask:
          state.currentTask?.id === action.payload.taskId
            ? null
            : state.currentTask,
      };
    case "STATS_SUCCESS":
      return {
        ...state,
        stats: action.payload.stats,
      };
    case "SET_FILTERS":
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
        pagination: { ...state.pagination, page: 1 }, // Reset to first page when filters change
      };
    case "SET_PAGE":
      return {
        ...state,
        pagination: { ...state.pagination, page: action.payload },
      };
    case "CLEAR_ERROR":
      return {
        ...state,
        error: null,
      };
    case "CLEAR_CURRENT_TASK":
      return {
        ...state,
        currentTask: null,
      };
    default:
      return state;
  }
}

// Tasks context
interface TasksContextType {
  state: TasksState;
  fetchTasks: () => Promise<void>;
  fetchTask: (id: string) => Promise<void>;
  createTask: (data: {
    title: string;
    description?: string;
    status: string;
  }) => Promise<void>;
  updateTask: (
    id: string,
    data: { title?: string; description?: string; status?: string }
  ) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  fetchStats: () => Promise<void>;
  setFilters: (filters: TasksState["filters"]) => void;
  setPage: (page: number) => void;
  clearError: () => void;
  clearCurrentTask: () => void;
}

const TasksContext = createContext<TasksContextType | undefined>(undefined);

// Tasks provider
export function TasksProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(tasksReducer, initialState);

  const fetchTasks = useCallback(async () => {
    dispatch({ type: "TASKS_START" });

    try {
      const response = await tasksApi.getTasks({
        page: state.pagination.page,
        limit: state.pagination.limit,
        ...state.filters,
      });

      if (response.success && response.data) {
        dispatch({
          type: "TASKS_SUCCESS",
          payload: {
            tasks: response.data.data || [],
            pagination: {
              page: response.data.page || state.pagination.page,
              limit: response.data.limit || state.pagination.limit,
              total: response.data.total || 0,
              totalPages: response.data.totalPages || 1,
            },
          },
        });
      } else {
        throw new Error(response.message || "Failed to fetch tasks");
      }
    } catch (error) {
      const errorMessage =
        error instanceof ApiError
          ? error.message
          : error instanceof Error
          ? error.message
          : "Failed to fetch tasks";

      dispatch({ type: "TASKS_FAILURE", payload: { error: errorMessage } });
    }
  }, [state.pagination.page, state.pagination.limit, state.filters]);

  const fetchTask = useCallback(async (id: string) => {
    dispatch({ type: "TASK_START" });

    try {
      const response = await tasksApi.getTask(id);

      if (response.success && response.data) {
        dispatch({
          type: "TASK_SUCCESS",
          payload: { task: response.data.task },
        });
      } else {
        throw new Error(response.message || "Failed to fetch task");
      }
    } catch (error) {
      const errorMessage =
        error instanceof ApiError
          ? error.message
          : error instanceof Error
          ? error.message
          : "Failed to fetch task";

      dispatch({ type: "TASK_FAILURE", payload: { error: errorMessage } });
    }
  }, []);

  const createTask = useCallback(
    async (data: { title: string; description?: string; status: string }) => {
      dispatch({ type: "TASKS_START" });

      try {
        const response = await tasksApi.createTask(data);

        if (response.success && response.data) {
          dispatch({
            type: "TASK_CREATE_SUCCESS",
            payload: { task: response.data.task },
          });
        } else {
          throw new Error(response.message || "Failed to create task");
        }
      } catch (error) {
        const errorMessage =
          error instanceof ApiError
            ? error.message
            : error instanceof Error
            ? error.message
            : "Failed to create task";

        dispatch({ type: "TASKS_FAILURE", payload: { error: errorMessage } });
        throw error;
      }
    },
    []
  );

  const updateTask = useCallback(
    async (
      id: string,
      data: { title?: string; description?: string; status?: string }
    ) => {
      dispatch({ type: "TASKS_START" });

      try {
        const response = await tasksApi.updateTask(id, data);

        if (response.success && response.data) {
          dispatch({
            type: "TASK_UPDATE_SUCCESS",
            payload: { task: response.data.task },
          });
        } else {
          throw new Error(response.message || "Failed to update task");
        }
      } catch (error) {
        const errorMessage =
          error instanceof ApiError
            ? error.message
            : error instanceof Error
            ? error.message
            : "Failed to update task";

        dispatch({ type: "TASKS_FAILURE", payload: { error: errorMessage } });
        throw error;
      }
    },
    []
  );

  const deleteTask = useCallback(async (id: string) => {
    try {
      const response = await tasksApi.deleteTask(id);

      if (response.success) {
        dispatch({
          type: "TASK_DELETE_SUCCESS",
          payload: { taskId: id },
        });
      } else {
        throw new Error(response.message || "Failed to delete task");
      }
    } catch (error) {
      const errorMessage =
        error instanceof ApiError
          ? error.message
          : error instanceof Error
          ? error.message
          : "Failed to delete task";

      throw new Error(errorMessage);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await tasksApi.getTaskStats();

      if (response.success && response.data) {
        dispatch({
          type: "STATS_SUCCESS",
          payload: { stats: response.data.stats },
        });
      }
    } catch (error) {
      // Silently fail for stats
      console.error("Failed to fetch task stats:", error);
    }
  }, []);

  const setFilters = useCallback((filters: TasksState["filters"]) => {
    dispatch({ type: "SET_FILTERS", payload: filters });
  }, []);

  const setPage = useCallback((page: number) => {
    dispatch({ type: "SET_PAGE", payload: page });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: "CLEAR_ERROR" });
  }, []);

  const clearCurrentTask = useCallback(() => {
    dispatch({ type: "CLEAR_CURRENT_TASK" });
  }, []);

  const value: TasksContextType = {
    state,
    fetchTasks,
    fetchTask,
    createTask,
    updateTask,
    deleteTask,
    fetchStats,
    setFilters,
    setPage,
    clearError,
    clearCurrentTask,
  };

  return (
    <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
  );
}

// Tasks hook
export function useTasks() {
  const context = useContext(TasksContext);
  if (context === undefined) {
    throw new Error("useTasks must be used within a TasksProvider");
  }
  return context;
}

// Export types
// TaskStats is
