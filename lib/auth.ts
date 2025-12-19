import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaClient } from "@/generated/prisma"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email và mật khẩu là bắt buộc")
        }

        // Tìm user trong database
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { customer: true },
        })

        if (!user) {
          throw new Error("Email hoặc mật khẩu không đúng")
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error("Email hoặc mật khẩu không đúng")
        }

        // Return user object
        return {
          id: String(user.id),
          email: user.email,
          name: user.name || null,
          role: user.role,
          customerId: user.customerId ? String(user.customerId) : null,
        }
      },
    }),
  ],
  
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        token.name = user.name
        token.role = user.role
        token.customerId = user.customerId
      }
      return token
    },
    
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.email = token.email as string
        session.user.name = token.name as string
        session.user.role = token.role as string
        session.user.customerId = token.customerId as string | null
      }
      return session
    },
  },
  
  pages: {
    signIn: "/login",
    error: "/login", 
  },
  
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, 
  },
  
  secret: process.env.NEXTAUTH_SECRET,
  
  debug: process.env.NODE_ENV === "development",
}