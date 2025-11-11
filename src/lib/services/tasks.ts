import { db } from "@/lib/db/schema";
import { tasks, taskChanges, users } from "@/lib/db/schema";
import { eq, and, desc, asc, like, sql, or } from "drizzle-orm";
import { TaskStatus } from "@/lib/types";

export interface CreateTaskData {
  title: string;
  description?: string;
  status: TaskStatus;
  userId: number;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: TaskStatus;
  changes?: TaskChangeData[];
}

export interface TaskChangeData {
  field: string;
  oldValue: string;
  newValue: string;
  userId: string;
}

export interface TaskFilters {
  status?: TaskStatus[];
  search?: string;
  userId?: number;
}

export interface TaskPagination {
  page: number;
  limit: number;
  orderBy?: "createdAt" | "updatedAt" | "title";
  order?: "asc" | "desc";
}

export class TaskService {
  /**
   * Create a new task
   */
  static async createTask(data: CreateTaskData) {
    const [task] = await db
      .insert(tasks)
      .values({
        title: data.title,
        description: data.description,
        status: data.status,
        userId: data.userId,
      })
      .returning();

    return task;
  }

  /**
   * Get task by ID
   */
  static async getTaskById(id: number, userId: number) {
    const [task] = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        userId: tasks.userId,
      })
      .from(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .limit(1);

    if (!task) {
      throw new Error("Task not found");
    }

    // Get change history
    const changes = await db
      .select({
        id: taskChanges.id,
        field: taskChanges.field,
        oldValue: taskChanges.oldValue,
        newValue: taskChanges.newValue,
        timestamp: taskChanges.timestamp,
        userId: taskChanges.userId,
      })
      .from(taskChanges)
      .where(eq(taskChanges.taskId, id))
      .orderBy(desc(taskChanges.timestamp));

    return {
      ...task,
      changes,
    };
  }

  /**
   * Get tasks with filtering and pagination
   */
  static async getTasks(
    filters: TaskFilters = {},
    pagination: TaskPagination = { page: 1, limit: 10 }
  ) {
    const {
      page = 1,
      limit = 10,
      orderBy = "createdAt",
      order = "desc",
    } = pagination;
    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [];

    if (filters.userId) {
      conditions.push(eq(tasks.userId, filters.userId));
    }

    if (filters.status && filters.status.length > 0) {
      conditions.push(sql`${tasks.status} IN ${filters.status}`);
    }

    if (filters.search) {
      conditions.push(
        or(
          like(tasks.title, `%${filters.search}%`),
          like(tasks.description, `%${filters.search}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count
    const [countResult] = await db
      .select({ count: sql`COUNT(*)` })
      .from(tasks)
      .where(whereClause);

    const total = Number(countResult.count);
    const totalPages = Math.ceil(total / limit);

    // Get tasks
    let query = db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        userId: tasks.userId,
      })
      .from(tasks)
      .where(whereClause)
      .limit(limit)
      .offset(offset);

    // Apply ordering
    if (orderBy === "title") {
      query =
        order === "asc"
          ? query.orderBy(asc(tasks.title))
          : query.orderBy(desc(tasks.title));
    } else if (orderBy === "updatedAt") {
      query =
        order === "asc"
          ? query.orderBy(asc(tasks.updatedAt))
          : query.orderBy(desc(tasks.updatedAt));
    } else {
      query =
        order === "asc"
          ? query.orderBy(asc(tasks.createdAt))
          : query.orderBy(desc(tasks.createdAt));
    }

    const tasksList = await query;

    return {
      tasks: tasksList,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Update task
   */
  static async updateTask(id: number, userId: number, data: UpdateTaskData) {
    // Check if task exists and belongs to user
    const existingTask = await this.getTaskById(id, userId);
    if (!existingTask) {
      throw new Error("Task not found");
    }

    // Update task
    const [updatedTask] = await db
      .update(tasks)
      .set({
        ...(data.title && { title: data.title }),
        ...(data.description !== undefined && {
          description: data.description,
        }),
        ...(data.status && { status: data.status }),
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id))
      .returning();

    // Record changes if provided
    if (data.changes && data.changes.length > 0) {
      for (const change of data.changes) {
        await db.insert(taskChanges).values({
          taskId: id,
          userId: parseInt(change.userId),
          field: change.field,
          oldValue: change.oldValue,
          newValue: change.newValue,
        });
      }
    }

    return updatedTask;
  }

  /**
   * Delete task
   */
  static async deleteTask(id: number, userId: number) {
    // Check if task exists and belongs to user
    const existingTask = await this.getTaskById(id, userId);
    if (!existingTask) {
      throw new Error("Task not found");
    }

    // Delete task (cascade will delete related changes)
    await db.delete(tasks).where(eq(tasks.id, id));

    return { success: true };
  }

  /**
   * Get task statistics for a user
   */
  static async getTaskStats(userId: number) {
    const result = await db
      .select({
        status: tasks.status,
        count: sql`COUNT(*)`,
      })
      .from(tasks)
      .where(eq(tasks.userId, userId))
      .groupBy(tasks.status);

    const stats = {
      total: 0,
      todo: 0,
      inProgress: 0,
      done: 0,
    };

    result.forEach((row: { status: string; count: number }) => {
      stats.total += Number(row.count);
      if (row.status === "TODO") stats.todo = Number(row.count);
      if (row.status === "IN_PROGRESS") stats.inProgress = Number(row.count);
      if (row.status === "DONE") stats.done = Number(row.count);
    });

    return stats;
  }
}
