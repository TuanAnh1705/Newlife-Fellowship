/* eslint-disable @typescript-eslint/no-explicit-any */
import * as jose from "jose"

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "supersecret"
)

export interface MyJwtPayload {
  userId: number
  role?: string
  customerId?: number | null
}

export async function verifyTokenEdge(token: string): Promise<MyJwtPayload | null> {
  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET)
    
    const jwtPayload = payload as unknown as MyJwtPayload
    
    if (!jwtPayload.userId || typeof jwtPayload.userId !== 'number') {
      console.error("Invalid token payload: missing userId")
      return null
    }
    
    return jwtPayload
  } catch (error) {
    console.error("Token verification failed:", error)
    return null
  }
}

export async function signTokenEdge(
  payload: MyJwtPayload, 
  expiresIn: string = "1h"
): Promise<string> {
  return await new jose.SignJWT(payload as Record<string, any>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(JWT_SECRET)
}