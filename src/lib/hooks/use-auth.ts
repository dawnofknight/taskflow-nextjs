import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/services/auth-context";

// Hook for authentication with navigation
export function useAuthWithNavigation() {
  const { state, login, register, logout, clearError } = useAuth();
  const router = useRouter();

  const loginWithRedirect = async (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => {
    try {
      await login(email, password, rememberMe);
      router.push("/dashboard");
    } catch (error) {
      // Error is already handled in the auth context
      throw error;
    }
  };

  const registerWithRedirect = async (
    name: string,
    email: string,
    password: string
  ) => {
    try {
      await register(name, email, password);
      router.push("/dashboard");
    } catch (error) {
      // Error is already handled in the auth context
      throw error;
    }
  };

  const logoutWithRedirect = async () => {
    try {
      await logout();
      router.push("/login");
    } catch (error) {
      // Still redirect even if logout fails
      router.push("/login");
    }
  };

  return {
    ...state,
    login: loginWithRedirect,
    register: registerWithRedirect,
    logout: logoutWithRedirect,
    clearError,
  };
}

// Hook for protected routes
export function useProtectedRoute(redirectTo: string = "/login") {
  const { state } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!state.isAuthenticated && !state.isLoading) {
      router.push(redirectTo);
    }
  }, [state.isAuthenticated, state.isLoading, router, redirectTo]);

  return {
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    user: state.user,
  };
}

// Hook for public routes (redirect if authenticated)
export function usePublicRoute(redirectTo: string = "/dashboard") {
  const { state } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (state.isAuthenticated && !state.isLoading) {
      router.push(redirectTo);
    }
  }, [state.isAuthenticated, state.isLoading, router, redirectTo]);

  return {
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
  };
}

// Hook for role-based access
export function useRoleAccess(
  allowedRoles: string[],
  redirectTo: string = "/dashboard"
) {
  const { state } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (state.isAuthenticated && !state.isLoading && state.user) {
      const hasAccess = allowedRoles.includes(state.user.role);
      if (!hasAccess) {
        router.push(redirectTo);
      }
    }
  }, [
    state.isAuthenticated,
    state.isLoading,
    state.user,
    allowedRoles,
    router,
    redirectTo,
  ]);

  return {
    hasAccess:
      state.isAuthenticated &&
      state.user &&
      allowedRoles.includes(state.user.role),
    isLoading: state.isLoading,
    user: state.user,
  };
}
