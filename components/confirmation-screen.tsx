"use client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"

export default function ConfirmationScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-12 shadow-lg text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-accent" />
          </div>
        </div>

        <h1 className="text-3xl font-semibold mb-4 text-balance">You are all set!</h1>
        <p className="text-muted-foreground mb-8">Let's explore your personalized style recommendations</p>

        <Button onClick={onContinue} className="w-full" size="lg">
          Go to Home
        </Button>
      </Card>
    </div>
  )
}
