"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/services/auth-context";
import { useTasks } from "@/lib/services/tasks-context";
import { useTaskManager, useTaskStats } from "@/lib/hooks/use-tasks";
import {
  Container,
  Grid,
  Card,
  Button,
  Badge,
  LoadingSpinner,
  SkeletonCard,
} from "@/components/ui";
import { TaskListView } from "@/components/tasks/task-list-view";
import { TaskCreationForm } from "@/components/tasks/task-creation-form";
import { TaskEditingModal } from "@/components/tasks/task-editing-modal";
import { Header } from "@/components/ui/layout";
import { Nav } from "@/components/ui/navigation";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Filter,
  Grid3X3,
  List,
} from "lucide-react";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: <BarChart3 className='h-4 w-4' />,
  },
  {
    href: "/dashboard/tasks",
    label: "Tasks",
    icon: <CheckCircle2 className='h-4 w-4' />,
  },
  {
    href: "/dashboard/profile",
    label: "Profile",
    icon: <List className='h-4 w-4' />,
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { state: authState } = useAuth();
  const { state: tasksState, fetchTasks } = useTasks();
  const { stats, isLoading: statsLoading } = useTaskStats();

  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [selectedTask, setSelectedTask] = React.useState<any>(null);
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = React.useState(false);

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!authState.isLoading && !authState.isAuthenticated) {
      router.push("/login");
    }
  }, [authState.isLoading, authState.isAuthenticated, router]);

  // Fetch tasks when authenticated
  React.useEffect(() => {
    if (authState.isAuthenticated) {
      fetchTasks();
    }
  }, [authState.isAuthenticated, fetchTasks]);

  if (authState.isLoading || !authState.isAuthenticated) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <LoadingSpinner
          size='lg'
          label='Loading dashboard...'
        />
      </div>
    );
  }

  const tasks = tasksState?.tasks || [];
  const recentTasks = tasks.slice(0, 5);
  const pendingTasks = tasks.filter(
    (task: any) => task.status === "TODO"
  ).length;
  const inProgressTasks = tasks.filter(
    (task: any) => task.status === "IN_PROGRESS"
  ).length;
  const completedTasks = tasks.filter(
    (task: any) => task.status === "DONE"
  ).length;

  return (
    <div className='min-h-screen bg-gray-50'>
      <Header className='bg-white shadow-sm'>
        <div className='px-6 py-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center space-x-4'>
              <h1 className='text-2xl font-bold text-gray-900'>Task Manager</h1>
              <Nav
                items={navItems}
                variant='tabs'
              />
            </div>
            <div className='flex items-center space-x-4'>
              <span className='text-sm text-gray-600'>
                Welcome, {authState.user?.name}
              </span>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className='h-4 w-4 mr-2' />
                New Task
              </Button>
            </div>
          </div>
        </div>
      </Header>

      <Container className='py-8'>
        {/* Stats Cards */}
        <Grid
          cols={4}
          gap='lg'
          className='mb-8'
        >
          <Card className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-600'>Total Tasks</p>
                <p className='text-3xl font-bold text-gray-900'>
                  {tasks.length}
                </p>
              </div>
              <div className='p-3 bg-blue-100 rounded-full'>
                <BarChart3 className='h-6 w-6 text-blue-600' />
              </div>
            </div>
          </Card>

          <Card className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-600'>Pending</p>
                <p className='text-3xl font-bold text-yellow-600'>
                  {pendingTasks}
                </p>
              </div>
              <div className='p-3 bg-yellow-100 rounded-full'>
                <Clock className='h-6 w-6 text-yellow-600' />
              </div>
            </div>
          </Card>

          <Card className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-600'>In Progress</p>
                <p className='text-3xl font-bold text-blue-600'>
                  {inProgressTasks}
                </p>
              </div>
              <div className='p-3 bg-blue-100 rounded-full'>
                <AlertCircle className='h-6 w-6 text-blue-600' />
              </div>
            </div>
          </Card>

          <Card className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-600'>Completed</p>
                <p className='text-3xl font-bold text-green-600'>
                  {completedTasks}
                </p>
              </div>
              <div className='p-3 bg-green-100 rounded-full'>
                <CheckCircle2 className='h-6 w-6 text-green-600' />
              </div>
            </div>
          </Card>
        </Grid>

        {/* Main Content */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          {/* Recent Tasks */}
          <div className='lg:col-span-2'>
            <Card className='p-6'>
              <div className='flex items-center justify-between mb-6'>
                <h2 className='text-xl font-semibold text-gray-900'>
                  Recent Tasks
                </h2>
                <div className='flex items-center space-x-2'>
                  <Button onClick={() => setShowFilters(!showFilters)}>
                    <Filter className='h-4 w-4 mr-2' />
                    Filters
                  </Button>
                  <div className='flex border border-gray-200 rounded-md'>
                    <Button
                      variant={viewMode === "grid" ? "default" : "outline"}
                      onClick={() => setViewMode("grid")}
                      className='rounded-r-none'
                    >
                      <Grid3X3 className='h-4 w-4' />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "default" : "outline"}
                      onClick={() => setViewMode("list")}
                      className='rounded-l-none'
                    >
                      <List className='h-4 w-4' />
                    </Button>
                  </div>
                </div>
              </div>

              {showFilters && (
                <div className='mb-6 p-4 bg-gray-50 rounded-lg'>
                  <p className='text-sm text-gray-600'>
                    Filter options will be implemented here
                  </p>
                </div>
              )}

              {tasksState.isLoading ? (
                <div className='space-y-4'>
                  {[1, 2, 3].map((i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : (
                <TaskListView
                  tasks={recentTasks}
                  showCreateButton={false}
                  onEditTask={(task) => {
                    setSelectedTask(task);
                    setShowEditModal(true);
                  }}
                />
              )}
            </Card>
          </div>

          {/* Sidebar */}
          <div className='space-y-6'>
            {/* Task Statistics */}
            <Card className='p-6'>
              <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                Task Statistics
              </h3>
              {statsLoading ? (
                <LoadingSpinner />
              ) : (
                <div className='space-y-4'>
                  <div className='flex justify-between'>
                    <span className='text-sm text-gray-600'>
                      Completion Rate
                    </span>
                    <span className='text-sm font-medium'>
                      {stats?.completionRate || 0}%
                    </span>
                  </div>
                  <div className='w-full bg-gray-200 rounded-full h-2'>
                    <div
                      className='bg-blue-600 h-2 rounded-full'
                      style={{ width: `${stats?.completionRate || 0}%` }}
                    />
                  </div>
                </div>
              )}
            </Card>

            {/* Quick Actions */}
            <Card className='p-6'>
              <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                Quick Actions
              </h3>
              <div className='space-y-3'>
                <Button
                  variant='outline'
                  className='w-full justify-start'
                  onClick={() => setShowCreateModal(true)}
                >
                  <Plus className='h-4 w-4 mr-2' />
                  Create New Task
                </Button>
                <Button
                  variant='outline'
                  className='w-full justify-start'
                  onClick={() => router.push("/dashboard/tasks")}
                >
                  <CheckCircle2 className='h-4 w-4 mr-2' />
                  View All Tasks
                </Button>
                <Button
                  variant='outline'
                  className='w-full justify-start'
                  onClick={() => router.push("/dashboard/profile")}
                >
                  <List className='h-4 w-4 mr-2' />
                  Profile Settings
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </Container>

      {/* Modals */}
      {showCreateModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
          <div className='relative max-w-2xl w-full'>
            <TaskCreationForm
              mode='modal'
              onSuccess={() => {
                setShowCreateModal(false);
              }}
              onCancel={() => setShowCreateModal(false)}
            />
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {selectedTask && (
        <TaskEditingModal
          task={selectedTask}
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedTask(null);
          }}
        />
      )}
    </div>
  );
}
