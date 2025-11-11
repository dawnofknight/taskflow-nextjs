"use client";
import { ReactNode } from 'react'
import { AuthProvider } from './auth-context'
import { TasksProvider } from './tasks-context'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AuthProvider>
      <TasksProvider>
        {children}
      </TasksProvider>
    </AuthProvider>
  )
}