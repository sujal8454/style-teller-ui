"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { UserData } from "@/app/page"

type Props = {
  userData: UserData
  updateUserData: (data: Partial<UserData>) => void
  onContinue: () => void
}

export default function UserDetailsScreen({ userData, updateUserData, onContinue }: Props) {
  const handleContinue = () => {
    if (!userData.name || !userData.age || !userData.gender) {
      alert("Please fill all fields")
      return
    }
    onContinue()
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <h1 className="text-3xl font-semibold text-center mb-8 text-balance">Tell us about yourself</h1>

        <div className="space-y-5">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Your name"
              value={userData.name}
              onChange={(e) => updateUserData({ name: e.target.value })}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              placeholder="Your age"
              value={userData.age}
              onChange={(e) => updateUserData({ age: e.target.value })}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="gender">Gender</Label>
            <Select value={userData.gender} onValueChange={(value) => updateUserData({ gender: value })}>
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={handleContinue} className="w-full mt-8" size="lg">
          Continue
        </Button>
      </Card>
    </div>
  )
}
