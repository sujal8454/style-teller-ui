"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { UserData, Screen } from "@/app/page"
import { Home, User, HelpCircle, ChevronRight, LogOut, Bell, Palette, Shield, Info } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useState } from "react"
import { Switch } from "@/components/ui/switch"

type Props = {
  userData: UserData
  updateUserData: (data: Partial<UserData>) => void
  onNavigate: (screen: Screen) => void
  onSignOut: () => void
}

type SettingsScreen = "main" | "notifications" | "privacy" | "about"

export default function AccountScreen({ userData, updateUserData, onNavigate, onSignOut }: Props) {
  const [showSignOutDialog, setShowSignOutDialog] = useState(false)
  const [showRetakeDialog, setShowRetakeDialog] = useState(false)
  const [settingsScreen, setSettingsScreen] = useState<SettingsScreen>("main")
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)

  const handleSignOut = () => {
    setShowSignOutDialog(false)
    onSignOut()
  }

  if (settingsScreen !== "main") {
    return (
      <div className="min-h-screen pb-20">
        <header className="bg-card border-b border-border sticky top-0 z-10 shadow-sm">
          <div className="px-4 py-6 flex flex-col items-center gap-3">
            <img src="https://i.ibb.co/3YMDZQVn/logo.png" alt="Style Teller" className="h-16 w-auto object-contain" />
            <h1 className="text-2xl font-serif">Style Teller</h1>
          </div>
        </header>

        <div className="px-4 py-8">
          <Button onClick={() => setSettingsScreen("main")} variant="ghost" className="mb-4">
            ← Back
          </Button>

          {settingsScreen === "notifications" && (
            <div>
              <h2 className="text-3xl font-semibold mb-6 text-balance">Notifications</h2>
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold mb-1">Push Notifications</h3>
                    <p className="text-sm text-muted-foreground">Receive updates about new outfits</p>
                  </div>
                  <Switch checked={notificationsEnabled} onCheckedChange={setNotificationsEnabled} />
                </div>
              </Card>
            </div>
          )}

          {settingsScreen === "privacy" && (
            <div>
              <h2 className="text-3xl font-semibold mb-6 text-balance">Privacy & Data</h2>
              <div className="space-y-3">
                <Card className="p-6">
                  <h3 className="font-semibold mb-2">Data Collection</h3>
                  <p className="text-sm text-muted-foreground">
                    We only collect data necessary to provide our services. Your character images are stored securely
                    and never shared with third parties.
                  </p>
                </Card>
                <Card className="p-6">
                  <h3 className="font-semibold mb-2">Account Deletion</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    You can request deletion of your account and all associated data.
                  </p>
                  <Button variant="destructive" size="sm">
                    Request Deletion
                  </Button>
                </Card>
              </div>
            </div>
          )}

          {settingsScreen === "about" && (
            <div>
              <h2 className="text-3xl font-semibold mb-6 text-balance">About Style Teller</h2>
              <div className="space-y-3">
                <Card className="p-6">
                  <h3 className="font-semibold mb-2">Version</h3>
                  <p className="text-sm text-muted-foreground">1.0.0</p>
                </Card>
                <Card className="p-6">
                  <h3 className="font-semibold mb-2">About</h3>
                  <p className="text-sm text-muted-foreground">
                    Style Teller is an AI-powered fashion styling app that helps you discover your perfect style and
                    create stunning outfits effortlessly.
                  </p>
                </Card>
              </div>
            </div>
          )}
        </div>

        <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg">
          <div className="flex items-center justify-around py-3 px-4">
            <button
              onClick={() => onNavigate("home")}
              className="flex flex-col items-center gap-1 text-muted-foreground"
            >
              <Home className="w-6 h-6" />
              <span className="text-xs">Home</span>
            </button>
            <button className="flex flex-col items-center gap-1 text-primary">
              <User className="w-6 h-6" />
              <span className="text-xs font-medium">Account</span>
            </button>
            <button
              onClick={() => onNavigate("help")}
              className="flex flex-col items-center gap-1 text-muted-foreground"
            >
              <HelpCircle className="w-6 h-6" />
              <span className="text-xs">Help</span>
            </button>
          </div>
        </nav>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="bg-card border-b border-border sticky top-0 z-10 shadow-sm">
        <div className="px-4 py-6 flex flex-col items-center gap-3">
          <img src="https://i.ibb.co/3YMDZQVn/logo.png" alt="Style Teller" className="h-16 w-auto object-contain" />
          <h1 className="text-2xl font-serif">Style Teller</h1>
        </div>
      </header>

      <div className="px-4 py-8">
        <h2 className="text-3xl font-semibold mb-8 text-balance">Account Settings</h2>

        <div className="space-y-3">
          {/* Account Info */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-2">Account</h3>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Name: {userData.name}</p>
                  <p>Age: {userData.age}</p>
                  <p>Gender: {userData.gender}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          </Card>

          {/* Character */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <img
                  src={userData.characterImage || "/placeholder.svg"}
                  alt="Your character"
                  className="w-16 h-20 object-cover rounded-lg"
                />
                <div>
                  <h3 className="font-semibold mb-1">Character</h3>
                  <Button onClick={() => setShowRetakeDialog(true)} variant="link" className="h-auto p-0 text-sm">
                    Retake
                  </Button>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          </Card>

          <div className="space-y-3 mt-6">
            <h3 className="text-lg font-semibold mb-3">Settings</h3>

            <Card
              className="p-6 cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setSettingsScreen("notifications")}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-muted-foreground" />
                  <h3 className="font-semibold">Notifications</h3>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>

            <Card className="p-6 cursor-not-allowed opacity-60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Palette className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <h3 className="font-semibold">Theme</h3>
                    <p className="text-xs text-muted-foreground">Coming soon</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>

            <Card
              className="p-6 cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setSettingsScreen("privacy")}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-muted-foreground" />
                  <h3 className="font-semibold">Privacy & Data</h3>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>

            <Card
              className="p-6 cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setSettingsScreen("about")}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Info className="w-5 h-5 text-muted-foreground" />
                  <h3 className="font-semibold">About Style Teller</h3>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>
          </div>

          {/* Sign Out */}
          <Card
            className="p-6 cursor-pointer hover:bg-destructive/5 transition-colors mt-6"
            onClick={() => setShowSignOutDialog(true)}
          >
            <div className="flex items-center justify-between text-destructive">
              <div className="flex items-center gap-3">
                <LogOut className="w-5 h-5" />
                <h3 className="font-semibold">Sign Out</h3>
              </div>
              <ChevronRight className="w-5 h-5" />
            </div>
          </Card>
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg">
        <div className="flex items-center justify-around py-3 px-4">
          <button onClick={() => onNavigate("home")} className="flex flex-col items-center gap-1 text-muted-foreground">
            <Home className="w-6 h-6" />
            <span className="text-xs">Home</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-primary">
            <User className="w-6 h-6" />
            <span className="text-xs font-medium">Account</span>
          </button>
          <button onClick={() => onNavigate("help")} className="flex flex-col items-center gap-1 text-muted-foreground">
            <HelpCircle className="w-6 h-6" />
            <span className="text-xs">Help</span>
          </button>
        </div>
      </nav>

      {/* Sign Out Confirmation */}
      <Dialog open={showSignOutDialog} onOpenChange={setShowSignOutDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure you want to sign out?</DialogTitle>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowSignOutDialog(false)}>
              Discard
            </Button>
            <Button variant="destructive" onClick={handleSignOut}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Retake Dialog */}
      <Dialog open={showRetakeDialog} onOpenChange={setShowRetakeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Retake Character Image</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">This feature will allow you to retake your character image.</p>
          <DialogFooter>
            <Button onClick={() => setShowRetakeDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
