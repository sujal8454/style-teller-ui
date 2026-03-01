"use client"

import { useState } from "react"

import IntroScreen from "@/components/intro-screen"
import LoginScreen from "@/components/login-screen"
import UserDetailsScreen from "@/components/user-details-screen"
import ImageCaptureScreen from "@/components/image-capture-screen"
import ChooseStyleScreen from "@/components/choose-style-screen"
import ConfirmationScreen from "@/components/confirmation-screen"
import HomeScreen from "@/components/home-screen"
import WardrobeScreen from "@/components/wardrobe-screen"
import AccountScreen from "@/components/account-screen"
import HelpScreen from "@/components/help-screen"
import GeneratorScreen from "@/components/generator-screen"


/* ---------------- TYPES ---------------- */

export type Screen =
  | "intro"
  | "login"
  | "userDetails"
  | "imageCapture"
  | "chooseStyle"
  | "confirmation"
  | "home"
  | "generator"
  | "wardrobe"
  | "account"
  | "help"

export type OutfitLayers = {
  top?: string
  bottom?: string
  shoes?: string
  accessory?: string
}

export type UserData = {
  name: string
  age: string
  gender: string
  characterImage: string
  selectedStyles: string[]
  outfitLayers?: OutfitLayers
}

/* ---------------- PAGE ---------------- */

export default function Page() {
  const [currentScreen, setCurrentScreen] = useState<Screen>(() => {
    if (typeof window !== "undefined") {
      const seen = sessionStorage.getItem("introSeen")
      return seen ? "login" : "intro"
    }
    return "intro"
  })

  const [userData, setUserData] = useState<UserData>({
    name: "",
    age: "",
    gender: "",
    characterImage: "/person-avatar-white-shirt.jpg",
    selectedStyles: [],
    outfitLayers: {},
  })

  // ⭐ NEW: selected style for generator
  const [generatorStyle, setGeneratorStyle] = useState<string>("")

  const updateUserData = (data: Partial<UserData>) => {
    setUserData(prev => ({ ...prev, ...data }))
  }

  const navigateTo = (screen: Screen) => {
    setCurrentScreen(screen)
  }

  const handleSignOut = () => {
    setCurrentScreen("login")
    setUserData({
      name: "",
      age: "",
      gender: "",
      characterImage: "/person-avatar-white-shirt.jpg",
      selectedStyles: [],
      outfitLayers: {},
    })
  }

  /* ---------------- INTRO ---------------- */

  if (currentScreen === "intro") {
    return <IntroScreen onComplete={() => navigateTo("login")} />
  }

  return (
    <main className="min-h-screen">
      {currentScreen === "login" && (
        <LoginScreen onLogin={() => navigateTo("userDetails")} />
      )}

      {currentScreen === "userDetails" && (
        <UserDetailsScreen
          userData={userData}
          updateUserData={updateUserData}
          onContinue={() => navigateTo("imageCapture")}
        />
      )}

      {currentScreen === "imageCapture" && (
        <ImageCaptureScreen
          userData={userData}
          updateUserData={updateUserData}
          onDone={() => navigateTo("chooseStyle")}
        />
      )}

      {currentScreen === "chooseStyle" && (
        <ChooseStyleScreen
          userData={userData}
          updateUserData={updateUserData}
          onContinue={() => navigateTo("confirmation")}
        />
      )}

      {currentScreen === "confirmation" && (
        <ConfirmationScreen onContinue={() => navigateTo("home")} />
      )}

      {currentScreen === "home" && (
  <HomeScreen
    userData={userData}
    onNavigate={navigateTo}
    onGenerate={(style) => {
      setGeneratorStyle(style)
      navigateTo("generator")
    }}
  />
)}

      {currentScreen === "generator" && (
  <GeneratorScreen
    userData={userData}
    selectedStyle={generatorStyle}
    onNavigate={navigateTo}
  />
)}

      {currentScreen === "wardrobe" && (
        <WardrobeScreen
          userData={userData}
          updateUserData={updateUserData}
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === "account" && (
        <AccountScreen
          userData={userData}
          updateUserData={updateUserData}
          onNavigate={navigateTo}
          onSignOut={handleSignOut}
        />
      )}

      {currentScreen === "help" && (
        <HelpScreen userData={userData} onNavigate={navigateTo} />
      )}
    </main>
  )
}
