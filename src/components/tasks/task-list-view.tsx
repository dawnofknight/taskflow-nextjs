"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Edit,
  Trash2,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
  Clock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useTasks } from "@/lib/services/tasks-context";

interface Task {
  id: string;
  title: string;
  description?: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  createdAt: string;
  updatedAt: string;
  userId: string;
}

interface TaskListViewProps {
  tasks?: Task[];
  onEditTask?: (task: Task) => void;
  onDeleteTask?: (taskId: string) => void;
  showCreateButton?: boolean;
}

const TASKS_PER_PAGE = 6;

export function TaskListView({
  tasks: initialTasks,
  onEditTask,
  onDeleteTask,
  showCreateButton = true,
}: TaskListViewProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks || []);
  const [loading, setLoading] = useState(!initialTasks);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([
    "TODO",
    "IN_PROGRESS",
    "DONE",
  ]);
  const [sortBy, setSortBy] = useState<"createdAt" | "updatedAt" | "title">(
    "createdAt"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const router = useRouter();
  const { toast } = useToast();
  const { deleteTask } = useTasks();

  useEffect(() => {
    if (initialTasks) {
      setTasks(initialTasks);
    }
  }, [initialTasks]);

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      await deleteTask(taskId);

      toast({
        title: "Success",
        description: "Task deleted successfully",
      });

      if (onDeleteTask) {
        onDeleteTask(taskId);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete task",
        variant: "destructive",
      });
    }
  };

  const handleStatusFilterChange = (status: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status]
    );
    setCurrentPage(1);
  };

  const handleEditTask = (task: Task) => {
    if (onEditTask) {
      onEditTask(task);
    } else {
      router.push(`/dashboard/tasks/${task.id}/edit`);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "TODO":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "DONE":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "TODO":
        return <div className='w-2 h-2 rounded-full bg-gray-400' />;
      case "IN_PROGRESS":
        return <div className='w-2 h-2 rounded-full bg-blue-400' />;
      case "DONE":
        return <div className='w-2 h-2 rounded-full bg-green-400' />;
      default:
        return <div className='w-2 h-2 rounded-full bg-gray-400' />;
    }
  };

  // Filter and sort tasks
  const filteredTasks = tasks
    .filter((task) => selectedStatuses.includes(task.status))
    .sort((a, b) => {
      const aValue =
        sortBy === "title" ? a.title : new Date(a[sortBy]).getTime();
      const bValue =
        sortBy === "title" ? b.title : new Date(b[sortBy]).getTime();

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Pagination
  const totalPages = Math.ceil(filteredTasks.length / TASKS_PER_PAGE);
  const startIndex = (currentPage - 1) * TASKS_PER_PAGE;
  const paginatedTasks = filteredTasks.slice(
    startIndex,
    startIndex + TASKS_PER_PAGE
  );

  if (loading) {
    return (
      <div className='space-y-6'>
        <div className='flex justify-between items-center'>
          <h1 className='text-2xl font-bold'>Tasks</h1>
          {showCreateButton && (
            <Button onClick={() => router.push("/dashboard/tasks/new")}>
              <Plus className='h-4 w-4 mr-2' />
              Create Task
            </Button>
          )}
        </div>
        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
          {[...Array(6)].map((_, i) => (
            <Card
              key={i}
              className='animate-pulse'
            >
              <CardHeader>
                <div className='h-4 bg-gray-200 rounded w-3/4' />
                <div className='h-3 bg-gray-200 rounded w-1/2' />
              </CardHeader>
              <CardContent>
                <div className='space-y-2'>
                  <div className='h-3 bg-gray-200 rounded' />
                  <div className='h-3 bg-gray-200 rounded w-5/6' />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4'>
        <div>
          <h1 className='text-2xl font-bold'>Tasks</h1>
          <p className='text-gray-600'>Manage your tasks efficiently</p>
        </div>
        {showCreateButton && (
          <Button onClick={() => router.push("/dashboard/tasks/new")}>
            <Plus className='h-4 w-4 mr-2' />
            Create Task
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className='p-6'>
          <div className='space-y-4'>
            {/* Status Filters */}
            <div>
              <div className='flex items-center gap-2 mb-3'>
                <Filter className='h-4 w-4' />
                <Label className='font-medium'>Filter by Status</Label>
              </div>
              <div className='flex flex-wrap gap-3'>
                {["TODO", "IN_PROGRESS", "DONE"].map((status) => (
                  <div
                    key={status}
                    className='flex items-center space-x-2'
                  >
                    <Checkbox
                      id={`status-${status}`}
                      checked={selectedStatuses.includes(status)}
                      onCheckedChange={() => handleStatusFilterChange(status)}
                    />
                    <Label
                      htmlFor={`status-${status}`}
                      className='text-sm font-normal cursor-pointer flex items-center gap-2'
                    >
                      {getStatusBadge(status)}
                      {status.replace("_", " ")}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Sort Options */}
            <div className='flex flex-col sm:flex-row gap-4'>
              <div className='flex-1'>
                <Label
                  htmlFor='sort-by'
                  className='block mb-2 font-medium'
                >
                  Sort by
                </Label>
                <Select
                  value={sortBy}
                  onValueChange={(value) => setSortBy(value as any)}
                >
                  <SelectTrigger id='sort-by'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='createdAt'>Created Date</SelectItem>
                    <SelectItem value='updatedAt'>Updated Date</SelectItem>
                    <SelectItem value='title'>Title</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex-1'>
                <Label
                  htmlFor='sort-order'
                  className='block mb-2 font-medium'
                >
                  Order
                </Label>
                <Select
                  value={sortOrder}
                  onValueChange={(value) =>
                    setSortOrder(value as "asc" | "desc")
                  }
                >
                  <SelectTrigger id='sort-order'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='desc'>Newest First</SelectItem>
                    <SelectItem value='asc'>Oldest First</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Task Cards */}
      {paginatedTasks.length === 0 ? (
        <Card>
          <CardContent className='p-12 text-center'>
            <div className='text-gray-500'>
              <div className='text-4xl mb-4'>📝</div>
              <h3 className='text-lg font-medium mb-2'>No tasks found</h3>
              <p className='text-sm mb-4'>
                {selectedStatuses.length === 0
                  ? "Please select at least one status filter"
                  : "No tasks match your current filters"}
              </p>
              {showCreateButton && (
                <Button onClick={() => router.push("/dashboard/tasks/new")}>
                  <Plus className='h-4 w-4 mr-2' />
                  Create Your First Task
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
          {paginatedTasks.map((task) => (
            <Card
              key={task.id}
              className='hover:shadow-md transition-shadow'
            >
              <CardHeader className='pb-3'>
                <div className='flex items-start justify-between gap-2'>
                  <CardTitle className='text-lg line-clamp-2'>
                    {task.title}
                  </CardTitle>
                  <Badge
                    className={getStatusColor(task.status)}
                    variant='outline'
                  >
                    {getStatusBadge(task.status)}
                    <span className='ml-1'>
                      {task.status.replace("_", " ")}
                    </span>
                  </Badge>
                </div>
                {task.description && (
                  <CardDescription className='line-clamp-2 mt-2'>
                    {task.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className='pt-0'>
                <div className='space-y-2 text-sm text-gray-600'>
                  <div className='flex items-center gap-2'>
                    <Calendar className='h-3 w-3' />
                    <span>Created {formatDate(task.createdAt)}</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <Clock className='h-3 w-3' />
                    <span>Updated {formatDate(task.updatedAt)}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className='flex gap-2 pt-3'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => handleEditTask(task)}
                  className='flex-1'
                >
                  <Edit className='h-3 w-3 mr-1' />
                  Edit
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => handleDeleteTask(task.id)}
                  className='flex-1 text-red-600 hover:text-red-700 hover:bg-red-50'
                >
                  <Trash2 className='h-3 w-3 mr-1' />
                  Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className='flex items-center justify-between'>
          <div className='text-sm text-gray-600'>
            Showing {startIndex + 1} to{" "}
            {Math.min(startIndex + TASKS_PER_PAGE, filteredTasks.length)} of{" "}
            {filteredTasks.length} tasks
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className='h-4 w-4' />
              Previous
            </Button>
            <div className='flex items-center gap-1'>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size='sm'
                    onClick={() => setCurrentPage(page)}
                    className='min-w-[32px]'
                  >
                    {page}
                  </Button>
                )
              )}
            </div>
            <Button
              variant='outline'
              size='sm'
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className='h-4 w-4' />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
