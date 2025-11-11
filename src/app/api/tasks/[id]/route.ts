import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Schema for task update
const updateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less').optional(),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional()
})

// GET /api/tasks/[id] - Get a specific task
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Authorization token required' 
        },
        { status: 401 }
      )
    }
    
    const token = authHeader.substring(7)
    let userId: string
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any
      userId = decoded.sub
    } catch (error) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid token' 
        },
        { status: 401 }
      )
    }
    
    // Get task with changes
    const task = await prisma.task.findFirst({
      where: {
        id: params.id,
        userId
      },
      include: {
        changes: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    })
    
    if (!task) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Task not found' 
        },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Task retrieved successfully',
      data: { task }
    })
  } catch (error) {
    console.error('Get task error:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to get task' 
      },
      { status: 500 }
    )
  }
}

// PUT /api/tasks/[id] - Update a specific task
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Authorization token required' 
        },
        { status: 401 }
      )
    }
    
    const token = authHeader.substring(7)
    let userId: string
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any
      userId = decoded.sub
    } catch (error) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid token' 
        },
        { status: 401 }
      )
    }
    
    // Check if task exists and belongs to user
    const existingTask = await prisma.task.findFirst({
      where: {
        id: params.id,
        userId
      }
    })
    
    if (!existingTask) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Task not found' 
        },
        { status: 404 }
      )
    }
    
    // Parse and validate request body
    const body = await request.json()
    const validation = updateTaskSchema.safeParse(body)
    
    if (!validation.success) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Validation failed',
          errors: validation.error.errors 
        },
        { status: 400 }
      )
    }
    
    const validatedData = validation.data
    
    // Track changes
    const changes = []
    
    if (validatedData.title !== undefined && validatedData.title !== existingTask.title) {
      changes.push({
        taskId: params.id,
        userId,
        field: 'title',
        oldValue: existingTask.title,
        newValue: validatedData.title,
      })
    }
    
    if (validatedData.description !== undefined && validatedData.description !== existingTask.description) {
      changes.push({
        taskId: params.id,
        userId,
        field: 'description',
        oldValue: existingTask.description || '',
        newValue: validatedData.description || '',
      })
    }
    
    if (validatedData.status !== undefined && validatedData.status !== existingTask.status) {
      changes.push({
        taskId: params.id,
        userId,
        field: 'status',
        oldValue: existingTask.status,
        newValue: validatedData.status,
      })
    }
    
    // Update task
    const updatedTask = await prisma.task.update({
      where: { id: params.id },
      data: validatedData
    })
    
    // Create change records
    if (changes.length > 0) {
      await prisma.taskChange.createMany({
        data: changes
      })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Task updated successfully',
      data: { task: updatedTask }
    })
  } catch (error) {
    console.error('Update task error:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to update task' 
      },
      { status: 500 }
    )
  }
}

// DELETE /api/tasks/[id] - Delete a specific task
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Authorization token required' 
        },
        { status: 401 }
      )
    }
    
    const token = authHeader.substring(7)
    let userId: string
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any
      userId = decoded.sub
    } catch (error) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid token' 
        },
        { status: 401 }
      )
    }
    
    // Check if task exists and belongs to user
    const existingTask = await prisma.task.findFirst({
      where: {
        id: params.id,
        userId
      }
    })
    
    if (!existingTask) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Task not found' 
        },
        { status: 404 }
      )
    }
    
    // Delete task changes first (due to foreign key constraint)
    await prisma.taskChange.deleteMany({
      where: { taskId: params.id }
    })
    
    // Delete task
    await prisma.task.delete({
      where: { id: params.id }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Task deleted successfully'
    })
  } catch (error) {
    console.error('Delete task error:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to delete task' 
      },
      { status: 500 }
    )
  }
}