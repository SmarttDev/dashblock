'use client'

import * as React from 'react'
import { Moon, Sun, Laptop } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

const themes = [
  { label: 'Light', value: 'light', icon: <Sun className="h-4 w-4" /> },
  { label: 'Dark', value: 'dark', icon: <Moon className="h-4 w-4" /> },
  { label: 'System', value: 'system', icon: <Laptop className="h-4 w-4" /> },
]

export function ThemeToggle() {
  const [theme, setTheme] = React.useState<string>(() => {
    if (typeof window === 'undefined') return 'system'
    return localStorage.getItem('theme') || 'system'
  })

  React.useEffect(() => {
    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      document.documentElement.classList.toggle('dark', isDark)
    } else {
      document.documentElement.classList.toggle('dark', theme === 'dark')
    }
    localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          {themes.find((t) => t.value === theme)?.icon}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map((t) => (
          <DropdownMenuItem
            key={t.value}
            onClick={() => setTheme(t.value)}
            className={`flex items-center gap-2 ${theme === t.value ? 'font-bold' : ''}`}
            aria-selected={theme === t.value}
          >
            {t.icon}
            {t.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
