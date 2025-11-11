"use client";
import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from "react";
import { authApi, ApiError } from "./api";

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  createdAt: string;
  updatedAt: string;
}

// Auth state types
interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

// Auth actions
type AuthAction =
  | { type: "AUTH_START" }
  | { type: "AUTH_SUCCESS"; payload: { user: User; token: string } }
  | { type: "AUTH_FAILURE"; payload: { error: string } }
  | { type: "LOGOUT" }
  | { type: "CLEAR_ERROR" };

// Initial state
const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: true, // Start as true to prevent premature redirects
  error: null,
  isAuthenticated: false,
};

// Auth reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "AUTH_START":
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case "AUTH_SUCCESS":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isLoading: false,
        error: null,
        isAuthenticated: true,
      };
    case "AUTH_FAILURE":
      return {
        ...state,
        isLoading: false,
        error: action.payload.error,
        user: null,
        token: null,
        isAuthenticated: false,
      };
    case "LOGOUT":
      return {
        ...initialState,
      };
    case "CLEAR_ERROR":
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
}

// Auth context
interface AuthContextType {
  state: AuthState;
  login: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Load auth data from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    const userStr = localStorage.getItem("auth_user");

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        dispatch({ type: "AUTH_SUCCESS", payload: { user, token } });
      } catch (error) {
        // Invalid stored data, clear it
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
        dispatch({ type: "LOGOUT" });
      }
    } else {
      // No stored auth, set loading to false
      dispatch({ type: "AUTH_FAILURE", payload: { error: "" } });
    }
  }, []);

  const login = async (
    email: string,
    password: string,
    rememberMe: boolean = false
  ) => {
    dispatch({ type: "AUTH_START" });

    try {
      const response = await authApi.login({ email, password, rememberMe });

      if (response.success && response.data) {
        const { user, token } = response.data;

        // Store in localStorage
        localStorage.setItem("auth_token", token);
        localStorage.setItem("auth_user", JSON.stringify(user));

        dispatch({ type: "AUTH_SUCCESS", payload: { user, token } });
      } else {
        throw new Error(response.message || "Login failed");
      }
    } catch (error) {
      const errorMessage =
        error &&
        typeof error === "object" &&
        "message" in error &&
        "status" in error
          ? error.message
          : error instanceof Error
          ? error.message
          : "Login failed";

      dispatch({
        type: "AUTH_FAILURE",
        payload: { error: errorMessage as string },
      });
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    dispatch({ type: "AUTH_START" });

    try {
      const response = await authApi.register({ name, email, password });

      if (response.success && response.data) {
        const { user, token } = response.data;

        // Store in localStorage
        localStorage.setItem("auth_token", token);
        localStorage.setItem("auth_user", JSON.stringify(user));

        dispatch({ type: "AUTH_SUCCESS", payload: { user, token } });
      } else {
        throw new Error(response.message || "Registration failed");
      }
    } catch (error) {
      const errorMessage =
        error &&
        typeof error === "object" &&
        "message" in error &&
        "status" in error
          ? error.message
          : error instanceof Error
          ? error.message
          : "Registration failed";

      dispatch({
        type: "AUTH_FAILURE",
        payload: { error: errorMessage as string },
      });
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // Ignore logout errors
    } finally {
      // Clear localStorage
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");

      dispatch({ type: "LOGOUT" });
    }
  };

  const clearError = () => {
    dispatch({ type: "CLEAR_ERROR" });
  };

  const checkAuth = async () => {
    if (!state.token) return;

    try {
      const response = await authApi.getCurrentUser();

      if (response.success && response.data) {
        const { user } = response.data;
        localStorage.setItem("auth_user", JSON.stringify(user));
        dispatch({
          type: "AUTH_SUCCESS",
          payload: { user, token: state.token },
        });
      }
    } catch (error) {
      // Token is invalid, logout
      await logout();
    }
  };

  const value: AuthContextType = {
    state,
    login,
    register,
    logout,
    clearError,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Auth hook
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
