import { createContext, useContext, useState, type ReactNode } from 'react'
import { toast } from '../ui'
import { byId } from '../data/catalog'

interface Preferences {
  pins: string[]
  togglePin: (id: string) => void
  dark: boolean
  toggleMode: () => void
  search: () => void
}

const Context = createContext<Preferences | null>(null)
export function usePreferences() {
  return useContext(Context)!
}

const labels = { pinned: 'pinned models', theme: 'theme', dismissed: 'announcement preference' }

function savePreference(name: keyof typeof labels, value: string) {
  try {
    const storage = name === 'dismissed' ? sessionStorage : localStorage
    storage.setItem(name, value)
    return true
  } catch {
    toast.add({type:'warning',title:`Couldn’t save your ${labels[name]}. Changes may be lost on reload.`, id: name })
    return false
  }
}

function loadPins(): string[] {
  let stored: unknown
  try {
    stored = JSON.parse(localStorage.getItem('pinned') ?? '[]')
  } catch {
    return []
  }
  if (!Array.isArray(stored)) return []
  return [...new Set(stored.filter((id) => byId.has(id)))]
}

export function useAnnouncement() {
  const [visible, setVisible] = useState(() => {
    try {
      return sessionStorage.getItem('dismissed') !== 'yes'
    } catch {
      return true
    }
  })

  function dismiss() {
    setVisible(false)
    savePreference('dismissed', 'yes')
  }

  return { visible, dismiss }
}

export function PreferencesProvider({ children, search }: { children: ReactNode; search: () => void }) {
  const [pins, setPins] = useState(loadPins)
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')

  function togglePin(id: string) {
    const remove = pins.includes(id)
    const next = remove ? pins.filter((item) => item !== id) : [...pins, id]
    setPins(next)
    if (savePreference('pinned', JSON.stringify(next))) {
      toast.add({type:'success',title:remove ? 'Model unpinned' : 'Model pinned'})
    }
  }

  function toggleMode() {
    const mode = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = mode
    setDark(!dark)
    savePreference('theme', mode)
  }

  return (
    <Context.Provider value={{ pins, togglePin, dark, toggleMode, search }}>{children}</Context.Provider>
  )
}
