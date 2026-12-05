import { NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"
const COOKIE = "bluepay_customer_session"

async function callAccountService(payload: Record<string, unknown>) {
  const base = process.env.BLUEPAY_ACCOUNT_AUTH_URL || "https://telegram-ai-support-backend.vercel.app/api/account-auth"
  const secret = process.env.BLUEPAY_APP_SHARED_SECRET
  if (!secret) throw new Error("BLUEPAY account connection is not configured yet.")
  const response = await fetch(base, {
    method: "POST",
    headers: { "content-type": "application/json", "x-bluepay-app-secret": secret },
    body: JSON.stringify(payload),
    cache: "no-store",
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error || "Account service is temporarily unavailable.")
    ;(error as Error & { status?: number }).status = response.status
    throw error
  }
  return data
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const action = String(body.action || "")
    if (action === "register" || action === "login") {
      const data = await callAccountService({
        action,
        fullName: body.fullName,
        email: body.email,
        password: body.password,
      })
      const response = NextResponse.json({ customer: data.customer, authenticated: true })
      response.cookies.set(COOKIE, data.sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires: new Date(data.expiresAt),
      })
      return response
    }
    if (action === "issue-telegram-link") {
      const sessionToken = request.cookies.get(COOKIE)?.value
      if (!sessionToken) return NextResponse.json({ error: "Please log in to BLUEPAY MOBILE first." }, { status: 401 })
      const data = await callAccountService({ action, sessionToken })
      return NextResponse.json(data)
    }
    if (action === "logout") {
      const response = NextResponse.json({ success: true })
      response.cookies.set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 })
      return response
    }
    return NextResponse.json({ error: "Unsupported account action." }, { status: 400 })
  } catch (error) {
    const status = (error as Error & { status?: number }).status || 503
    return NextResponse.json({ error: error instanceof Error ? error.message : "Account service is unavailable." }, { status })
  }
}
