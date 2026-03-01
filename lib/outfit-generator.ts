// lib/outfit-generator.ts

export type GeneratedOutfit = {
  id: string
  image: string
  style: string
  createdAt: number
}

type GenerateParams = {
  characterImage: string
  style: string
  count?: number
}

/**
 * MOCK generator (Phase 2)
 * Later replaced by real AI
 */
export function generateOutfits({
  characterImage,
  style,
  count = 4,
}: GenerateParams): GeneratedOutfit[] {
  return Array.from({ length: count }).map((_, index) => ({
    id: `${style}-${Date.now()}-${index}`,
    image: `${characterImage}?style=${style}&v=${index}`, // fake variation
    style,
    createdAt: Date.now(),
  }))
}
