import jwt, { JwtPayload } from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "supersecret"
const ACCESS_EXPIRES_IN = "1h"
const REFRESH_EXPIRES_IN = "7d"

export interface MyJwtPayload extends JwtPayload {
  userId: number
  role?: string
  customerId?: number | null
}

export function signAccessToken(payload: Omit<MyJwtPayload, keyof JwtPayload>): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXPIRES_IN })
}

export function signRefreshToken(payload: Omit<MyJwtPayload, keyof JwtPayload>): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_EXPIRES_IN })
}

export function verifyToken(token: string): MyJwtPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    if (typeof decoded === "string") return null
    return decoded as MyJwtPayload
  } catch (error) {
    console.error("Token verification failed:", error)
    return null
  }
}