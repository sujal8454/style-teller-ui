"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { UserData, Screen } from "@/app/page"
import {
  Plus,
  Home,
  User,
  HelpCircle,
  X,
  Camera,
  Upload,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import {
  getWardrobe,
  addWardrobeItem,
} from "@/lib/wardrobe-storage"

import {
  WardrobeItem,
  WardrobeCategory,
} from "@/lib/wardrobe"

import CharacterRenderer from "@/components/character-renderer"

/* ---------------- TYPES ---------------- */

type Props = {
  userData: UserData
  updateUserData: (data: Partial<UserData>) => void
  onNavigate: (screen: Screen) => void
}

/* ---------------- CONSTANTS ---------------- */

const CATEGORIES: WardrobeCategory[] = ["top", "bottom", "shoes", "accessory"]

const CATEGORY_LABEL: Record<WardrobeCategory, string> = {
  top: "Top Wear",
  bottom: "Bottom Wear",
  shoes: "Shoes",
  accessory: "Accessories",
}

/* ---------------- COMPONENT ---------------- */

export default function WardrobeScreen({
  userData,
  updateUserData,
  onNavigate,
}: Props) {
  /* ---------------- STATE ---------------- */

  const [items, setItems] = useState<WardrobeItem[]>([])
  const [showSidebar, setShowSidebar] = useState(false)
  const [activeCategory, setActiveCategory] =
    useState<WardrobeCategory>("top")

  const [showAddOptions, setShowAddOptions] = useState(false)
  const [showProcessing, setShowProcessing] = useState(false)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  /* ---------------- LOAD WARDROBE ---------------- */

  useEffect(() => {
    setItems(getWardrobe())
  }, [])

  /* ---------------- APPLY CLOTH ---------------- */

  const applyItemToCharacter = (item: WardrobeItem) => {
    updateUserData({
      outfitLayers: {
        ...userData.outfitLayers,
        [item.category]: item.image,
      },
    })
  }

  /* ---------------- UPLOAD HANDLERS ---------------- */

  const handleGalleryClick = () => {
    setShowAddOptions(false)
    fileInputRef.current?.click()
  }

  const handleFileSelected = (file: File) => {
    const reader = new FileReader()

    reader.onload = () => {
      const newItem: WardrobeItem = {
        id: Date.now().toString(),
        category: "top", // Phase-2 default
        name: "Uploaded Item",
        image: reader.result as string,
        color: "unknown",
        createdAt: Date.now(),
      }

      addWardrobeItem(newItem)
      setItems(getWardrobe())
      setActiveCategory("top")

      setShowProcessing(true)
      setTimeout(() => setShowProcessing(false), 700)
    }

    reader.readAsDataURL(file)
  }

  /* ---------------- DERIVED ---------------- */

  const categoryItems = items.filter(
    (item) => item.category === activeCategory
  )

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen pb-20 relative overflow-hidden">
      {/* HEADER */}
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="px-4 py-6 flex flex-col items-center gap-2">
          <img
            src="https://i.ibb.co/3YMDZQVn/logo.png"
            className="h-16"
            alt="Style Teller"
          />
          <h1 className="text-2xl font-serif">Style Teller</h1>
        </div>
      </header>

      {/* CONTENT */}
      <div className="px-4 py-8">
        <div className="flex justify-between mb-6">
          <h2 className="text-2xl font-semibold">Own Wardrobe</h2>
          <Button size="sm" onClick={() => setShowAddOptions(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>

        <div className="relative min-h-[520px]">
          {/* CHARACTER */}
          <div
            className={cn(
              "absolute inset-0 flex justify-center transition-transform duration-500",
              showSidebar && "-translate-x-[28%]"
            )}
          >
            <button onClick={() => setShowSidebar(true)}>
              <CharacterRenderer
                base={userData.characterImage}
                layers={userData.outfitLayers}
              />
            </button>
          </div>

          {/* SIDEBAR */}
          <div
            className={cn(
              "absolute right-0 top-0 h-full bg-background shadow-xl transition-all duration-500",
              showSidebar ? "w-[62%]" : "w-0 overflow-hidden"
            )}
          >
            <div className="p-5 h-full">
              {/* Header */}
              <div className="flex justify-between mb-4">
                <h3 className="text-lg font-semibold">Categories</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowSidebar(false)}
                >
                  <X />
                </Button>
              </div>

              {/* Categories */}
              <div className="flex gap-2 overflow-x-auto mb-5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm whitespace-nowrap",
                      activeCategory === cat
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted"
                    )}
                  >
                    {CATEGORY_LABEL[cat]}
                  </button>
                ))}
              </div>

              {/* Items */}
              {categoryItems.length === 0 ? (
                <p className="text-sm opacity-60">
                  No items in this category
                </p>
              ) : (
                <div className="space-y-4">
                  {categoryItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => applyItemToCharacter(item)}
                      className="border rounded-lg p-3 w-full hover:bg-muted/40 transition"
                    >
                      <img
                        src={item.image}
                        className="w-full h-48 object-contain"
                        alt={item.name}
                      />
                      <p className="text-center mt-2 text-sm font-medium">
                        {item.name}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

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

      {/* ADD OPTIONS */}
      <Dialog open={showAddOptions} onOpenChange={setShowAddOptions}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Item</DialogTitle>
          </DialogHeader>
          <Button className="w-full">
            <Camera className="mr-2" /> Camera (later)
          </Button>
          <Button
            variant="outline"
            onClick={handleGalleryClick}
            className="w-full"
          >
            <Upload className="mr-2" /> Gallery
          </Button>
        </DialogContent>
      </Dialog>

      {/* PROCESSING */}
      <Dialog open={showProcessing}>
        <DialogContent>
          <DialogTitle>Saving item…</DialogTitle>
        </DialogContent>
      </Dialog>

      {/* FILE INPUT */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) =>
          e.target.files && handleFileSelected(e.target.files[0])
        }
      />
    </div>
  )
}
