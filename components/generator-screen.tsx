"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { UserData, Screen } from "@/app/page"
import { X, Home, User, HelpCircle } from "lucide-react"
import CharacterRenderer from "@/components/character-renderer"

type Props = {
  userData: UserData
  selectedStyle: string
  onNavigate: (screen: Screen) => void
}

type OutfitLayers = {
  top?: string
  bottom?: string
  shoes?: string
}

type GeneratedOutfit = {
  id: number
  layers: OutfitLayers
}

/* ---------------- PRESET OUTFITS (TEMP) ---------------- */

const PRESET_OUTFITS: Record<string, OutfitLayers[]> = {
  casual: [
    {
      top: "/outfits/casual/top-1.png",
      bottom: "/outfits/casual/bottom-1.png",
      shoes: "/outfits/casual/shoes-1.png",
    },
    {
      top: "/outfits/casual/top-2.png",
      bottom: "/outfits/casual/bottom-2.png",
      shoes: "/outfits/casual/shoes-2.png",
    },
    {
      top: "/outfits/casual/top-3.png",
      bottom: "/outfits/casual/bottom-3.png",
      shoes: "/outfits/casual/shoes-3.png",
    },
    {
      top: "/outfits/casual/top-4.png",
      bottom: "/outfits/casual/bottom-4.png",
      shoes: "/outfits/casual/shoes-4.png",
    },
  ],
}

export default function GeneratorScreen({
  userData,
  selectedStyle,
  onNavigate,
}: Props) {
  const [expanded, setExpanded] = useState<number | null>(null)

  const outfits: GeneratedOutfit[] =
    PRESET_OUTFITS[selectedStyle]?.map((layers, i) => ({
      id: i,
      layers,
    })) || []

  const saveToWardrobe = () => {
    alert("Outfit saved (logic added later)")
    setExpanded(null)
  }

  return (
    <div className="min-h-screen pb-20">
      {/* HEADER */}
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="px-4 py-6 text-center">
          <h1 className="text-xl font-semibold capitalize">
            {selectedStyle} Outfits
          </h1>
          <p className="text-sm text-muted-foreground">
            Generated for you
          </p>
        </div>
      </header>

      {/* GRID */}
      <div className="px-4 py-8 grid grid-cols-2 gap-4">
        {outfits.map(outfit => (
          <button
            key={outfit.id}
            onClick={() => setExpanded(outfit.id)}
            className="rounded-xl border bg-card overflow-hidden"
          >
            <div className="aspect-[3/4] bg-muted flex items-center justify-center">
              <CharacterRenderer
                base={userData.characterImage}
                layers={outfit.layers}
              />
            </div>
            <div className="p-3 text-sm font-medium">
              Outfit {outfit.id + 1}
            </div>
          </button>
        ))}
      </div>

      {/* FULL PREVIEW */}
      {expanded !== null && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setExpanded(null)}
        >
          <div
            className="bg-card rounded-2xl max-w-md w-full"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative flex justify-center p-4">
              <button
                onClick={() => setExpanded(null)}
                className="absolute top-3 right-3"
              >
                <X />
              </button>

              <CharacterRenderer
                base={userData.characterImage}
                layers={outfits[expanded].layers}
              />
            </div>

            <div className="p-6">
              <Button onClick={saveToWardrobe} className="w-full" size="lg">
                Save to Wardrobe
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM NAV */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t">
        <div className="flex justify-around py-3">
          <button onClick={() => onNavigate("home")}>
            <Home />
          </button>
          <button onClick={() => onNavigate("account")}>
            <User />
          </button>
          <button onClick={() => onNavigate("help")}>
            <HelpCircle />
          </button>
        </div>
      </nav>
    </div>
  )
}
