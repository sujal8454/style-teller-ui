"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import type { UserData, Screen } from "@/app/page"
import { Home, User, HelpCircle } from "lucide-react"

type Props = {
  userData: UserData
  onNavigate: (screen: Screen) => void
}

export default function HelpScreen({ userData, onNavigate }: Props) {
  const [name, setName] = useState(userData.name)
  const [email, setEmail] = useState("")
  const [problem, setProblem] = useState("")

  const handleSubmit = () => {
    if (!name || !email || !problem) {
      alert("Please fill all fields")
      return
    }
    alert("Your message has been submitted. We will get back to you soon!")
    setProblem("")
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="bg-card border-b border-border sticky top-0 z-10 shadow-sm">
        <div className="px-4 py-6 text-center">
          <h1 className="text-2xl font-serif">Style Teller</h1>
          <img
            src="https://i.ibb.co/3YMDZQVn/logo.png"
            alt="Style Teller"
            className="h-6 object-contain mx-auto mt-2"
          />
        </div>
      </header>

      <div className="px-4 py-8">
        <h2 className="text-3xl font-semibold mb-3 text-balance">How can we help?</h2>
        <p className="text-muted-foreground mb-8">
          Fill out the form below and we'll get back to you as soon as possible
        </p>

        <Card className="p-8">
          <div className="space-y-5">
            <div>
              <Label htmlFor="help-name">Name</Label>
              <Input
                id="help-name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="help-email">Email</Label>
              <Input
                id="help-email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="help-problem">Problem Description</Label>
              <Textarea
                id="help-problem"
                placeholder="Describe your issue or question..."
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                className="mt-1.5 min-h-[150px]"
              />
            </div>

            <Button onClick={handleSubmit} className="w-full" size="lg">
              Submit
            </Button>
          </div>
        </Card>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg">
        <div className="flex items-center justify-around py-3 px-4">
          <button onClick={() => onNavigate("home")} className="flex flex-col items-center gap-1 text-muted-foreground">
            <Home className="w-6 h-6" />
            <span className="text-xs">Home</span>
          </button>
          <button
            onClick={() => onNavigate("account")}
            className="flex flex-col items-center gap-1 text-muted-foreground"
          >
            <User className="w-6 h-6" />
            <span className="text-xs">Account</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-primary">
            <HelpCircle className="w-6 h-6" />
            <span className="text-xs font-medium">Help</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
