export type BillingCycle = 'weekly' | 'monthly' | 'yearly' | 'custom'


export interface Subscription {
    id?: string
    name: string
    provider?: string
    plan?: string
    price: number
    currency: string
    billingCycle: BillingCycle
    intervalCount?: number // default 1
    nextChargeDate: string // ISO date (UI) ou Timestamp no Firestore
    trialEndDate?: string | null
    autoRenew: boolean
    status: 'active' | 'paused' | 'canceled'
    tags?: string[]
    paymentMethod?: string
    reminderDaysBefore?: number // default do usuário
    createdAt?: any
    updatedAt?: any
}