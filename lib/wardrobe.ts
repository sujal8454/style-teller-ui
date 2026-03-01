export type WardrobeCategory = "top" | "bottom" | "shoes" | "accessory"

export type WardrobeItem = {
  id: string
  category: WardrobeCategory
  name: string
  image: string
  color?: string
  createdAt: number
}
