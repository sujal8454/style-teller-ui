"use client"

import { useEffect } from "react"

export default function IntroScreen({
  onComplete,
}: {
  onComplete: () => void
}) {
  // Skip button handler
  const handleSkip = () => {
    sessionStorage.setItem("introSeen", "true")
    onComplete()
  }

  // Auto end intro after 13 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      sessionStorage.setItem("introSeen", "true")
      onComplete()
    }, 13000)

    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div className="fixed inset-0 bg-black z-50">
      {/* Skip button */}
      <button
        onClick={handleSkip}
        className="absolute top-4 right-4 z-50 text-white text-sm opacity-80 hover:opacity-100"
      >
        Skip
      </button>

      {/* Intro video */}
      <iframe
        src="https://player.vimeo.com/video/1132084228?autoplay=1&loop=0&muted=1&controls=0"
        className="w-full h-full"
        allow="autoplay; fullscreen"
        title="Style Teller Intro"
      />
    </div>
  )
}
