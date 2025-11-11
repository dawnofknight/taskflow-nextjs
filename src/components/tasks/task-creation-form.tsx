"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

const createTaskSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must not exceed 100 characters"),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).default("TODO"),
});

type CreateTaskFormData = z.infer<typeof createTaskSchema>;

interface TaskCreationFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  mode?: "modal" | "page";
}

export function TaskCreationForm({
  onSuccess,
  onCancel,
  mode = "page",
}: TaskCreationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { createTask } = useTasks();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "TODO",
    },
  });

  const status = watch("status");

  const onSubmit = async (data: CreateTaskFormData) => {
    setIsLoading(true);
    try {
      await createTask({
        title: data.title,
        description: data.description,
        status: data.status,
      });

      toast({
        title: "Success",
        description: "Task created successfully!",
      });

      if (onSuccess) {
        onSuccess();
      } else {
        reset();
        router.push("/dashboard");
        router.refresh();
      }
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

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      router.push("/dashboard");
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 100) {
      setValue("title", value);
    }
  };

  return (
    <Card
      className={`w-full ${
        mode === "modal" ? "max-w-2xl" : "max-w-2xl mx-auto"
      }`}
    >
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Plus className='h-5 w-5' />
          Create New Task
        </CardTitle>
        <CardDescription>
          Fill in the details below to create a new task. All fields marked with
          * are required.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className='space-y-6'>
          <div className='space-y-2'>
            <Label htmlFor='title'>
              Title <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='title'
              type='text'
              placeholder='Enter task title (max 100 characters)'
              {...register("title")}
              onChange={handleTitleChange}
              className={errors.title ? "border-red-500" : ""}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            <div className='flex justify-between items-center'>
              {errors.title ? (
                <p
                  id='title-error'
                  className='text-sm text-red-500'
                >
                  {errors.title.message}
                </p>
              ) : (
                <div />
              )}
              <p className='text-xs text-gray-500'>
                {watch("title").length}/100
              </p>
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='description'>Description</Label>
            <Textarea
              id='description'
              placeholder='Enter task description (optional)'
              className='min-h-[120px] resize-none'
              {...register("description")}
              aria-describedby={
                errors.description ? "description-error" : undefined
              }
            />
            {errors.description && (
              <p
                id='description-error'
                className='text-sm text-red-500'
              >
                {errors.description.message}
              </p>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='status'>Status</Label>
            <Select
              value={status}
              onValueChange={(value) =>
                setValue("status", value as "TODO" | "IN_PROGRESS" | "DONE")
              }
            >
              <SelectTrigger
                id='status'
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
                id='status-error'
                className='text-sm text-red-500'
              >
                {errors.status.message}
              </p>
            )}
          </div>
        </CardContent>
        <CardFooter className='flex justify-between'>
          <Button
            type='button'
            variant='outline'
            onClick={handleCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type='submit'
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                Creating...
              </>
            ) : (
              "Create Task"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
