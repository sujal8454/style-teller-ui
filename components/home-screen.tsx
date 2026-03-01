"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { UserData, Screen } from "@/app/page"
import { Sparkles, Home, User, HelpCircle } from "lucide-react"

/* ---------------- TYPES ---------------- */

type Props = {
  userData: UserData
  onNavigate: (screen: Screen) => void
  onGenerate: (style: string) => void
}

/* ---------------- COMPONENT ---------------- */

export default function HomeScreen({
  userData,
  onNavigate,
  onGenerate,
}: Props) {
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null)

  const handleGenerate = () => {
    if (!selectedStyle) return
    onGenerate(selectedStyle) // 👉 goes to Generator Screen
  }

  return (
    <div className="min-h-screen pb-20">
      {/* HEADER */}
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="px-4 py-6 flex flex-col items-center gap-3">
          <img
            src="https://i.ibb.co/3YMDZQVn/logo.png"
            alt="Style Teller"
            className="h-16"
          />
          <h1 className="text-2xl font-serif">Style Teller</h1>
        </div>
      </header>

      {/* CONTENT */}
      <div className="px-4 py-8">
        {/* WELCOME */}
        <div className="mb-10">
          <h2 className="text-3xl font-semibold mb-2">
            Welcome back, {userData.name}!
          </h2>
          <p className="text-muted-foreground">
            Choose a style and generate outfits
          </p>
        </div>

        {/* STYLE SELECTION */}
        <section className="mb-10">
          <h3 className="text-xl font-semibold mb-4">Featured Styles</h3>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {userData.selectedStyles.map(style => (
              <button
                key={style}
                onClick={() => setSelectedStyle(style)}
                className={cn(
                  "p-5 rounded-xl border-2 capitalize font-medium transition-all",
                  selectedStyle === style
                    ? "border-accent bg-accent/10 shadow-lg"
                    : "border-border bg-card hover:border-accent/50"
                )}
              >
                {style}
              </button>
            ))}
          </div>

          <Button
            onClick={handleGenerate}
            disabled={!selectedStyle}
            className={cn(
              "w-full transition-all",
              !selectedStyle && "opacity-50 cursor-not-allowed"
            )}
            size="lg"
          >
            <Sparkles className="mr-2" />
            Generate Outfit
          </Button>
        </section>

        {/* OWN WARDROBE */}
        <section className="bg-secondary/30 rounded-2xl p-6 text-center">
          <h3 className="text-xl font-semibold mb-2">Own Wardrobe</h3>
          <p className="text-muted-foreground mb-5 text-sm">
            Upload your clothes and mix & match
          </p>
          <Button
            onClick={() => onNavigate("wardrobe")}
            size="lg"
            className="w-full"
          >
            Open Wardrobe
          </Button>
        </section>
      </div>

      {/* BOTTOM NAV */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t">
        <div className="flex justify-around py-3">
          <button className="text-primary">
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
