"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export default function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showNotificationDialog, setShowNotificationDialog] = useState(false)
  const [showLaterDialog, setShowLaterDialog] = useState(false)

  const handleSubmit = () => {
    if (password.length < 8) {
      alert("Password must be at least 8 characters")
      return
    }
    if (mode === "signup" && password !== confirmPassword) {
      alert("Passwords do not match")
      return
    }
    setShowNotificationDialog(true)
  }

  const handleAllow = () => {
    setShowNotificationDialog(false)
    onLogin()
  }

  const handleLater = () => {
    setShowNotificationDialog(false)
    setShowLaterDialog(true)
    setTimeout(() => {
      setShowLaterDialog(false)
      onLogin()
    }, 1500)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <div className="flex justify-center mb-8">
          <img src="https://i.ibb.co/3YMDZQVn/logo.png" alt="Style Teller Logo" className="h-24 object-contain" />
        </div>

        <h1 className="text-3xl font-semibold text-center mb-8 text-balance">Welcome to Style Teller</h1>

        <div className="flex gap-2 mb-6">
          <Button
            variant={mode === "login" ? "default" : "outline"}
            className={cn("flex-1 transition-all duration-300", mode === "login" && "shadow-md")}
            onClick={() => setMode("login")}
          >
            Login
          </Button>
          <Button
            variant={mode === "signup" ? "default" : "outline"}
            className={cn("flex-1 transition-all duration-300", mode === "signup" && "shadow-md")}
            onClick={() => setMode("signup")}
          >
            Sign Up
          </Button>
        </div>

        <div className="space-y-4">
          <div
            className={cn(
              "transition-all duration-300",
              mode === "signup" ? "opacity-100 translate-y-0" : "opacity-100 translate-y-0",
            )}
          >
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5"
            />
            <p className="text-xs text-muted-foreground mt-1.5">At least 8 characters</p>
          </div>

          {mode === "signup" && (
            <div className="transition-all duration-300 opacity-100 translate-y-0">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5"
              />
            </div>
          )}
        </div>

        <Button onClick={handleSubmit} className="w-full mt-6" size="lg">
          {mode === "login" ? "Login" : "Sign Up"}
        </Button>
      </Card>

      <Dialog open={showNotificationDialog} onOpenChange={setShowNotificationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-balance">Allow notifications from Style Teller to stay connected</DialogTitle>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={handleLater}>
              Later
            </Button>
            <Button onClick={handleAllow}>Allow</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showLaterDialog} onOpenChange={setShowLaterDialog}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center py-4">
            <p className="text-muted-foreground">You can enable notifications later in settings</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
