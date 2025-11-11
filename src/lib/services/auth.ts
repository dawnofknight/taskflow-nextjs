import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { db } from '@/lib/db/schema'
import { users, sessions } from '@/lib/db/schema'
import { eq, and, gt } from 'drizzle-orm'
import { randomUUID } from 'crypto'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'
const COOKIE_NAME = 'auth-token'

export interface AuthUser {
  id: number
  name: string
  email: string
}

export interface LoginCredentials {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterCredentials {
  name: string
  email: string
  password: string
}

export class AuthService {
  /**
   * Register a new user
   */
  static async register(credentials: RegisterCredentials): Promise<AuthUser> {
    // Check if user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, credentials.email))
      .limit(1)

    if (existingUser.length > 0) {
      throw new Error('User with this email already exists')
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(credentials.password, 12)

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        name: credentials.name,
        email: credentials.email,
        password: hashedPassword,
      })
      .returning()

    return {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    }
  }

  /**
   * Login user
   */
  static async login(credentials: LoginCredentials): Promise<{ user: AuthUser; token: string }> {
    // Find user
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, credentials.email))
      .limit(1)

    if (!user) {
      throw new Error('Invalid email or password')
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(credentials.password, user.password)
    if (!isValidPassword) {
      throw new Error('Invalid email or password')
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: credentials.rememberMe ? '30d' : '24h' }
    )

    // Create session
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + (credentials.rememberMe ? 30 : 1))

    await db.insert(sessions).values({
      userId: user.id,
      token,
      expiresAt,
    })

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token,
    }
  }

  /**
   * Logout user
   */
  static async logout(token?: string): Promise<void> {
    if (token) {
      await db.delete(sessions).where(eq(sessions.token, token))
    }
  }

  /**
   * Get current user from token
   */
  static async getCurrentUser(token?: string): Promise<AuthUser | null> {
    if (!token) return null

    try {
      // Verify JWT
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string }

      // Check if session exists and is valid
      const [session] = await db
        .select()
        .from(sessions)
        .where(
          and(
            eq(sessions.token, token),
            gt(sessions.expiresAt, new Date())
          )
        )
        .limit(1)

      if (!session) {
        return null
      }

      // Get user info
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, decoded.userId))
        .limit(1)

      if (!user) {
        return null
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
      }
    } catch (error) {
      return null
    }
  }

  /**
   * Set auth cookie
   */
  static async setAuthCookie(token: string): Promise<void> {
    const cookieStore = await cookies()
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: '/',
    })
  }

  /**
   * Get auth cookie
   */
  static async getAuthCookie(): Promise<string | undefined> {
    const cookieStore = await cookies()
    return cookieStore.get(COOKIE_NAME)?.value
  }

  /**
   * Clear auth cookie
   */
  static async clearAuthCookie(): Promise<void> {
    const cookieStore = await cookies()
    cookieStore.delete(COOKIE_NAME)
  }

  /**
   * Clean up expired sessions
   */
  static async cleanupExpiredSessions(): Promise<void> {
    await db.delete(sessions).where(gt(sessions.expiresAt, new Date()))
  }
}