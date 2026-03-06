"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter, usePathname, useLocale } from "@/i18n/routing"
import { flags } from "@/utils/flagsUtil";
import Image from "next/image";

type Option = {
  label: string
  value: 'en' | 'zh'
}

const options: Option[] = [
  { label: "EN", value: "en" },
  { label: "ZH", value: "zh" },
]

export default function Dropdown() {
  const [selected, setSelected] = useState<Option>(options[0])
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()

  useEffect(() => {
    const current = options.find(opt => opt.value === locale)
    if (current) {
      setSelected(current)
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [locale])

  const handleLanguageChange = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale })
  }

  const handleSelect = (option: Option) => {
    setSelected(option)
    setOpen(false)
    handleLanguageChange(option.value)
  }

  return (
    <div className="relative inline-block w-[80px]" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between bg-white "
      >
        <div className="flex items-center gap-2">
          <Image src={flags[selected.value]} alt={selected.label} width={24} height={24} />
          <div className="align-middle text-sm font-medium text-gray-500 dark:text-gray-400">
            <span className="w-[22px] h-[19px]">{selected.label}</span>
          </div>
        </div>
        <svg className="w-[24px] h-[24px] text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <ul className="absolute z-10 mt-1 w-[130px] right-0 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {options.map((option) => (
            <li
              key={option.value}
              onClick={() => handleSelect(option)}
              className="flex items-center px-4 py-2 cursor-pointer hover:bg-gray-100 justify-around"
            >
              <Image src={flags[option.value]} alt={option.label} width={24} height={24} />
              <span className="pl-2">{option.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
