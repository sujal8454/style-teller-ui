"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { UserData } from "@/app/page"

type Props = {
  userData: UserData
  updateUserData: (data: Partial<UserData>) => void
  onContinue: () => void
}

const styles = [
  { id: "formal", name: "Formal", icon: "👔" },
  { id: "casual", name: "Casual", icon: "👕" },
  { id: "streetwear", name: "Streetwear", icon: "🧥" },
  { id: "indian", name: "Indian Wear", icon: "🥻" },
  { id: "western", name: "Western", icon: "🤠" },
]

export default function ChooseStyleScreen({ userData, updateUserData, onContinue }: Props) {
  const [selectedStyles, setSelectedStyles] = useState<string[]>(userData.selectedStyles || [])

  const toggleStyle = (styleId: string) => {
    setSelectedStyles((prev) => {
      if (prev.includes(styleId)) {
        return prev.filter((id) => id !== styleId)
      } else {
        if (prev.length >= 3) {
          alert("You can select maximum 3 styles")
          return prev
        }
        return [...prev, styleId]
      }
    })
  }

  const handleContinue = () => {
    if (selectedStyles.length === 0) {
      alert("Please select at least 1 style")
      return
    }
    updateUserData({ selectedStyles })
    onContinue()
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-8 shadow-lg">
        <h1 className="text-3xl font-semibold text-center mb-3 text-balance">Choose Your Style</h1>
        <p className="text-center text-muted-foreground mb-8">Select 1 to 3 styles that match your taste</p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {styles.map((style) => (
            <button
              key={style.id}
              onClick={() => toggleStyle(style.id)}
              className={cn(
                "relative p-4 rounded-xl border-2 transition-all hover:scale-105 flex flex-col items-center justify-center h-[140px]",
                selectedStyles.includes(style.id)
                  ? "border-accent bg-accent/10 shadow-lg"
                  : "border-border bg-card hover:border-accent/50",
              )}
            >
              <div className="text-4xl mb-2">{style.icon}</div>
              <div className="font-medium text-center text-sm leading-tight line-clamp-2 px-1">{style.name}</div>
              {selectedStyles.includes(style.id) && (
                <div className="absolute top-2 right-2 w-6 h-6 bg-accent rounded-full flex items-center justify-center text-white text-xs">
                  ✓
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="text-center text-sm text-muted-foreground mb-4">
          {selectedStyles.length} of 3 styles selected
        </div>

        <Button onClick={handleContinue} className="w-full" size="lg">
          Continue
        </Button>
      </Card>
    </div>
  )
}
