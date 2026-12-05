"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, ShieldCheck, Send, Loader2 } from "lucide-react"

export default function ConnectTelegramPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [linkUrl, setLinkUrl] = useState("")

  async function createLink() {
    setLoading(true)
    setError("")
    setLinkUrl("")
    try {
      const response = await fetch("/api/account-auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "issue-telegram-link" }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Unable to create your Telegram link.")
      setLinkUrl(data.linkUrl)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to create your Telegram link.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen px-5 py-8 flex flex-col" style={{ backgroundColor: "#0000FF" }}>
      <div className="flex items-center gap-3 mb-10">
        <Link href="/dashboard" className="text-white"><ArrowLeft size={22} /></Link>
        <span className="text-white font-semibold">BLUEPAY MOBILE</span>
      </div>
      <section className="w-full max-w-md mx-auto my-auto bg-white rounded-2xl p-6 shadow-xl">
        <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-4">
          <ShieldCheck className="text-blue-700" size={28} />
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">Connect Telegram Support</h1>
        <p className="text-sm text-gray-600 mb-5">Securely connect your BLUEPAY MOBILE account to the official Telegram customer-support bot. Your password, PIN and OTP will never be shared with Telegram.</p>
        <button onClick={createLink} disabled={loading} className="w-full rounded-full py-3 px-4 bg-blue-700 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
          {loading ? "Creating secure link..." : "Generate Telegram connection link"}
        </button>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        {linkUrl && (
          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm font-semibold text-gray-900 mb-2">Your one-time link is ready</p>
            <p className="text-xs text-gray-600 mb-3">It expires in 10 minutes and can only be used once. Open it using the Telegram account you want to connect.</p>
            <a href={linkUrl} className="block text-center rounded-full py-3 px-4 bg-blue-700 text-white font-semibold">Open Telegram and connect</a>
          </div>
        )}
      </section>
    </main>
  )
}
