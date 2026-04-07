'use client'

import { useRouter } from 'next/navigation'
import TransactionForm from '@/components/TransactionForm'

export default function TransactionFormWrapper() {
  const router = useRouter()

  return (
    <TransactionForm
      onSuccess={() => {
        router.refresh()
      }}
    />
  )
}
