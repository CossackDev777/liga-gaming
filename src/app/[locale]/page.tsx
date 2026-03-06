'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'

export default function LocaleRedirect() {
  const router = useRouter()
  const pathname = usePathname()
  const locale = pathname.split('/')[1]

  useEffect(() => {
    router.push(`/${locale}/website/domainManagement`)
  }, [router, locale])

  return (
    <>
      <p>Redirecting...</p>
    </>
  )
}
