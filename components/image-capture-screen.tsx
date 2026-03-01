"use client"

import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import type { UserData } from "@/app/page"
import { Camera, Upload } from "lucide-react"

type Props = {
  userData: UserData
  updateUserData: (data: Partial<UserData>) => void
  onDone: () => void
}

export default function ImageCaptureScreen({
  userData,
  updateUserData,
  onDone,
}: Props) {
  const cameraInputRef = useRef<HTMLInputElement | null>(null)
  const galleryInputRef = useRef<HTMLInputElement | null>(null)

  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileSelected = async (file: File) => {
    const reader = new FileReader()

    reader.onload = async () => {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch("/api/character-cleanup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            imageBase64: reader.result,
            gender: userData.gender,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          setError(data.error || "AI failed")
          setLoading(false)
          return
        }

        if (!data.image) {
          setError("AI did not return image.")
          setLoading(false)
          return
        }

        setPreviewImage(`data:image/png;base64,${data.image}`)
      } catch (err) {
        console.error(err)
        setError("AI failed. Try again.")
      } finally {
        setLoading(false)
      }
    }

    reader.readAsDataURL(file)
  }

  const confirmImage = () => {
    if (!previewImage) return
    updateUserData({ characterImage: previewImage })
    onDone()
  }

  const captureAgain = () => {
    setPreviewImage(null)
    setError(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-medium">Processing character…</p>
      </div>
    )
  }

  if (previewImage) {
    return (
      <div className="min-h-screen px-4 py-6 pb-28">
        <h1 className="text-2xl font-semibold text-center mb-6">
          Character Preview
        </h1>

        <img
          src={previewImage}
          className="w-full h-[420px] object-contain rounded-2xl mb-6"
          alt="Character preview"
        />

        <div className="fixed bottom-0 left-0 right-0 bg-background border-t">
          <div className="max-w-md mx-auto flex gap-3 p-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={captureAgain}
            >
              Capture Again
            </Button>
            <Button className="flex-1" onClick={confirmImage}>
              Confirm
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-8 pb-20">
      <h1 className="text-2xl font-semibold text-center mb-2">
        Capture Your Character
      </h1>

      <p className="text-center text-muted-foreground mb-6">
        Stand straight • Full body • Good lighting
      </p>

      <div className="space-y-4 mb-8">
        <Instruction
          title="Full Body Shot"
          text="Show your complete body from head to toe."
        />
        <Instruction
          title="Plain Background"
          text="Use a simple background for best results."
        />
        <Instruction
          title="Good Lighting"
          text="Avoid shadows and dark areas."
        />
        <Instruction
          title="Natural Light Preferred"
          text="Daylight gives best realistic output."
        />
      </div>

      {error && (
        <p className="text-center text-red-500 mb-4">
          {error}
        </p>
      )}

      <div className="space-y-3">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => galleryInputRef.current?.click()}
        >
          <Upload className="mr-2" />
          Upload Image
        </Button>

        <Button
          className="w-full"
          onClick={() => cameraInputRef.current?.click()}
        >
          <Camera className="mr-2" />
          Take from Camera
        </Button>
      </div>

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) =>
          e.target.files && handleFileSelected(e.target.files[0])
        }
      />

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) =>
          e.target.files && handleFileSelected(e.target.files[0])
        }
      />
    </div>
  )
}

function Instruction({
  title,
  text,
}: {
  title: string
  text: string
}) {
  return (
    <div className="border rounded-xl p-4 bg-card">
      <h3 className="font-medium mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  )
}
