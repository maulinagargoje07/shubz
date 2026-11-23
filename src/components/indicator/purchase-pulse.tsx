"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { formatINR } from "@/lib/money"

/**
 * A toast the moment a new purchase lands while the dashboard is open.
 *
 * The dashboard refreshes itself every few seconds; this sees the list of
 * latest payments change, works out which payment IDs it hasn't seen before,
 * and says so. The first render only takes note of what is already there, so
 * reloading the page never announces old news.
 */
export type PulsePayment = {
  paymentId: string
  fullName: string
  amountPaise: number
  plan: string | null
  renewal: boolean
}

export function PurchasePulse({ payments, accessHref }: { payments: PulsePayment[]; accessHref: string }) {
  const router = useRouter()
  const seen = useRef<Set<string> | null>(null)

  useEffect(() => {
    if (seen.current === null) {
      seen.current = new Set(payments.map((p) => p.paymentId))
      return
    }
    for (const payment of payments) {
      if (seen.current.has(payment.paymentId)) continue
      seen.current.add(payment.paymentId)
      const who = `${payment.fullName}${payment.plan ? ` · ${payment.plan}` : ""}`
      // Either way TradingView access is due: a first purchase needs it, and
      // a renewal needs it given again for the new period.
      toast.success(`${payment.renewal ? "AutoPay renewal" : "New purchase"} · ${formatINR(payment.amountPaise, { paise: false })}`, {
        description: payment.renewal ? `${who}. Give TradingView access again for the new period.` : `${who}. Give TradingView access.`,
        duration: payment.renewal ? 20000 : 8000,
        action: { label: "Give access", onClick: () => router.push(accessHref) },
      })
    }
  }, [payments, accessHref, router])

  return null
}
