import { defineRouting } from "next-intl/routing"
import { createNavigation } from "next-intl/navigation"
import { useLocale as useIntlLocale } from "next-intl"

export const routing = defineRouting({
  locales: ["en", "zh"],
  defaultLocale: "en",
  localeDetection: true
})

// Wrapped navigation and locale hook
export const { Link, redirect, usePathname, useRouter } = createNavigation(routing)
export const useLocale = () => useIntlLocale()
