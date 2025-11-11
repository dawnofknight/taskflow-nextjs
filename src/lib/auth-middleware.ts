import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

// Get JWT secret from environment variable or use fallback
const JWT_SECRET =
  process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production";

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export function withAuth(
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    try {
      const token = extractTokenFromRequest(req);

      if (!token) {
        return NextResponse.json(
          { error: "Authentication required" },
          { status: 401 }
        );
      }

      const decoded = verifyToken(token);

      if (!decoded) {
        return NextResponse.json(
          { error: "Invalid or expired token" },
          { status: 401 }
        );
      }

      // Add user info to request
      const authenticatedReq = req as AuthenticatedRequest;
      authenticatedReq.user = {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role || "user",
      };

      return handler(authenticatedReq);
    } catch (error) {
      console.error("Authentication error:", error);
      return NextResponse.json(
        { error: "Authentication failed" },
        { status: 500 }
      );
    }
  };
}

export async function authMiddleware(
  request: NextRequest
): Promise<NextRequest> {
  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return request;
  }

  const token = authHeader.substring(7);
  const decoded = verifyToken(token);

  if (!decoded) {
    return request;
  }

  // Add user info to request headers for downstream use
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-user-id", decoded.userId);
  requestHeaders.set("x-user-email", decoded.email);
  if (decoded.role) {
    requestHeaders.set("x-user-role", decoded.role);
  }

  // Create a new request with the modified headers
  const newRequest = new NextRequest(request, {
    headers: requestHeaders,
  });

  return newRequest;
}

function extractTokenFromRequest(req: NextRequest): string | null {
  // Try to get token from Authorization header
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }

  // Fallback to cookies
  const token = req.cookies.get("auth_token")?.value;
  return token || null;
}

function verifyToken(
  token: string
): { userId: string; email: string; role?: string } | null {
  try {
    const result = jwt.verify(token, JWT_SECRET) as any;
    // Extract only the properties we need from the JWT payload
    return (
      {
        userId: result.sub || result.userId,
        email: result.email,
        role: result.role,
      } || null
    );
  } catch (error) {
    console.error("Error extracting user ID:", error);
    return null;
  }
}
