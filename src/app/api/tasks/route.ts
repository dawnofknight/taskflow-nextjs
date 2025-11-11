import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Schema for task creation
const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).default('TODO')
})

// Schema for task update
const updateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less').optional(),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional()
})

// GET /api/tasks - Get all tasks for the authenticated user
export async function GET(request: NextRequest) {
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
    
    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    // Build where clause
    const where: any = { userId }
    
    if (status && ['TODO', 'IN_PROGRESS', 'DONE'].includes(status)) {
      where.status = status
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    // Get tasks with pagination
    const tasks = await prisma.task.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * limit,
      take: limit
    })
    
    // Get total count for pagination
    const total = await prisma.task.count({ where })
    
    return NextResponse.json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: {
        tasks,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    })
  } catch (error) {
    console.error('Get tasks error:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to get tasks' 
      },
      { status: 500 }
    )
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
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
    
    // Parse and validate request body
    const body = await request.json()
    const validation = createTaskSchema.safeParse(body)
    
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
    
    // Create task
    const task = await prisma.task.create({
      data: {
        ...validation.data,
        userId
      }
    })
    
    // Create initial task change record
    await prisma.taskChange.create({
      data: {
        taskId: task.id,
        userId,
        field: 'title',
        oldValue: '',
        newValue: task.title,
      }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Task created successfully',
      data: { task }
    }, { status: 201 })
  } catch (error) {
    console.error('Create task error:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to create task' 
      },
      { status: 500 }
    )
  }
}