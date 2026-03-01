import { WardrobeItem } from "./wardrobe"

const STORAGE_KEY = "style-teller-wardrobe"

export function getWardrobe(): WardrobeItem[] {
  if (typeof window === "undefined") return []

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveWardrobe(items: WardrobeItem[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function addWardrobeItem(item: WardrobeItem) {
  const current = getWardrobe()
  saveWardrobe([...current, item])
}

export function removeWardrobeItem(id: string) {
  const current = getWardrobe()
  saveWardrobe(current.filter(item => item.id !== id))
}
