"use client";

import { useState, useEffect } from "react";
import { Loader2, Save, X, History, Clock, User, Edit } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useTasks } from "@/lib/services/tasks-context";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const updateTaskSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must not exceed 100 characters"),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
});

type UpdateTaskFormData = z.infer<typeof updateTaskSchema>;

interface TaskChange {
  field: string;
  oldValue: string;
  newValue: string;
  timestamp: string;
  userId: string;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  createdAt: string;
  updatedAt: string;
  userId: string;
  changes?: TaskChange[];
}

interface TaskEditingModalProps {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updatedTask: Task) => void;
}

export function TaskEditingModal({
  task,
  isOpen,
  onClose,
  onSuccess,
}: TaskEditingModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [originalData, setOriginalData] = useState<UpdateTaskFormData>({
    title: task.title,
    description: task.description || "",
    status: task.status,
  });
  const { toast } = useToast();
  const { updateTask } = useTasks();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, dirtyFields },
    setValue,
    watch,
    reset,
  } = useForm<UpdateTaskFormData>({
    resolver: zodResolver(updateTaskSchema),
    defaultValues: originalData,
  });

  const status = watch("status");
  const title = watch("title");
  const description = watch("description");

  useEffect(() => {
    if (isOpen) {
      const newOriginalData = {
        title: task.title,
        description: task.description || "",
        status: task.status,
      };
      setOriginalData(newOriginalData);
      reset(newOriginalData);
    }
  }, [isOpen, task, reset]);

  const onSubmit = async (data: UpdateTaskFormData) => {
    setIsLoading(true);
    try {
      await updateTask(task.id, {
        title: data.title,
        description: data.description,
        status: data.status,
      });

      toast({
        title: "Success",
        description: "Task updated successfully!",
      });

      onClose();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 100) {
      setValue("title", value);
    }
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFieldName = (field: string) => {
    return field
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase());
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={onClose}
    >
      <DialogContent className='max-w-2xl max-h-[90vh] overflow-hidden'>
        <DialogHeader>
          <div className='flex items-center justify-between'>
            <div>
              <DialogTitle className='flex items-center gap-2'>
                <Edit className='h-5 w-5' />
                Edit Task
              </DialogTitle>
              <DialogDescription>
                Update the task details below. Changes will be tracked
                automatically.
              </DialogDescription>
            </div>
            <Button
              variant='ghost'
              size='sm'
              onClick={() => setShowHistory(!showHistory)}
              className='ml-4'
            >
              <History className='h-4 w-4 mr-1' />
              History
            </Button>
          </div>
        </DialogHeader>

        <div className='flex flex-col lg:flex-row gap-6'>
          {/* Main Form */}
          <div className='flex-1 space-y-6'>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className='space-y-6'
            >
              <div className='space-y-2'>
                <Label htmlFor='edit-title'>
                  Title <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='edit-title'
                  type='text'
                  placeholder='Enter task title (max 100 characters)'
                  {...register("title")}
                  onChange={handleTitleChange}
                  className={errors.title ? "border-red-500" : ""}
                  aria-invalid={!!errors.title}
                  aria-describedby={
                    errors.title ? "edit-title-error" : undefined
                  }
                />
                <div className='flex justify-between items-center'>
                  {errors.title ? (
                    <p
                      id='edit-title-error'
                      className='text-sm text-red-500'
                    >
                      {errors.title.message}
                    </p>
                  ) : (
                    <div />
                  )}
                  <p className='text-xs text-gray-500'>{title.length}/100</p>
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='edit-description'>Description</Label>
                <Textarea
                  id='edit-description'
                  placeholder='Enter task description (optional)'
                  className='min-h-[120px] resize-none'
                  {...register("description")}
                  aria-describedby={
                    errors.description ? "edit-description-error" : undefined
                  }
                />
                {errors.description && (
                  <p
                    id='edit-description-error'
                    className='text-sm text-red-500'
                  >
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div className='space-y-2'>
                <Label htmlFor='edit-status'>Status</Label>
                <Select
                  value={status}
                  onValueChange={(value: "TODO" | "IN_PROGRESS" | "DONE") =>
                    setValue("status", value)
                  }
                >
                  <SelectTrigger
                    id='edit-status'
                    className={errors.status ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder='Select task status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='TODO'>
                      <div className='flex items-center gap-2'>
                        <div className='w-2 h-2 rounded-full bg-gray-400' />
                        To Do
                      </div>
                    </SelectItem>
                    <SelectItem value='IN_PROGRESS'>
                      <div className='flex items-center gap-2'>
                        <div className='w-2 h-2 rounded-full bg-blue-400' />
                        In Progress
                      </div>
                    </SelectItem>
                    <SelectItem value='DONE'>
                      <div className='flex items-center gap-2'>
                        <div className='w-2 h-2 rounded-full bg-green-400' />
                        Done
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.status && (
                  <p
                    id='edit-status-error'
                    className='text-sm text-red-500'
                  >
                    {errors.status.message}
                  </p>
                )}
              </div>

              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={onClose}
                  disabled={isLoading}
                >
                  <X className='h-4 w-4 mr-2' />
                  Cancel
                </Button>
                <Button
                  type='submit'
                  disabled={isLoading || !isDirty}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className='mr-2 h-4 w-4' />
                      Save Changes
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </div>

          {/* Change History Sidebar */}
          {showHistory && (
            <div className='lg:w-80 border-l lg:pl-6'>
              <div className='space-y-4'>
                <div>
                  <h3 className='font-medium flex items-center gap-2'>
                    <History className='h-4 w-4' />
                    Change History
                  </h3>
                  <p className='text-sm text-gray-600 mt-1'>
                    Recent changes to this task
                  </p>
                </div>

                {task.changes && task.changes.length > 0 ? (
                  <ScrollArea className='h-96'>
                    <div className='space-y-3'>
                      {task.changes.map((change, index) => (
                        <div
                          key={index}
                          className='border rounded-lg p-3 space-y-2'
                        >
                          <div className='flex items-center gap-2 text-sm'>
                            <Clock className='h-3 w-3 text-gray-400' />
                            <span className='text-gray-600'>
                              {formatDate(change.timestamp)}
                            </span>
                          </div>
                          <div className='text-sm'>
                            <div className='font-medium text-gray-900 mb-1'>
                              {formatFieldName(change.field)}
                            </div>
                            <div className='space-y-1'>
                              <div className='text-red-600 text-xs'>
                                <span className='font-medium'>From:</span>{" "}
                                {change.oldValue || "(empty)"}
                              </div>
                              <div className='text-green-600 text-xs'>
                                <span className='font-medium'>To:</span>{" "}
                                {change.newValue || "(empty)"}
                              </div>
                            </div>
                          </div>
                          <div className='flex items-center gap-2 text-xs text-gray-500'>
                            <User className='h-3 w-3' />
                            <span>User {change.userId}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className='text-center py-8 text-gray-500'>
                    <History className='h-8 w-8 mx-auto mb-2 opacity-50' />
                    <p className='text-sm'>No changes recorded yet</p>
                  </div>
                )}

                {/* Current Task Info */}
                <div className='border-t pt-4 space-y-2'>
                  <h4 className='font-medium text-sm'>Current Task Info</h4>
                  <div className='space-y-1 text-sm'>
                    <div className='flex justify-between'>
                      <span className='text-gray-600'>Created:</span>
                      <span>{formatDate(task.createdAt)}</span>
                    </div>
                    <div className='flex justify-between'>
                      <span className='text-gray-600'>Updated:</span>
                      <span>{formatDate(task.updatedAt)}</span>
                    </div>
                    <div className='flex justify-between'>
                      <span className='text-gray-600'>Status:</span>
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
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
