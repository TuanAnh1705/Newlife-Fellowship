import { cookies } from "next/headers"
import { verifyToken, MyJwtPayload } from "./jwt"

export async function getCurrentUser(): Promise<MyJwtPayload | null> {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get("accessToken")?.value

  if (!accessToken) {
    return null
  }

  const decoded = verifyToken(accessToken)
  return decoded
}

export async function requireAuth(): Promise<MyJwtPayload> {
  const user = await getCurrentUser()
  
  if (!user) {
    throw new Error("Unauthorized")
  }
  
  return user
}