import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Trash2, Plus } from 'lucide-react'

interface MultiplayerSetupProps {
  onSetupComplete: (players: string[]) => void
  onBack: () => void
}

export function MultiplayerSetup({ onSetupComplete, onBack }: MultiplayerSetupProps) {
  const [playerCount, setPlayerCount] = useState<number>(2)
  const [playerNames, setPlayerNames] = useState<string[]>(Array(2).fill(''))

  const handlePlayerCountChange = (count: string) => {
    const numCount = parseInt(count)
    setPlayerCount(numCount)
    
    // Adjust player names array
    const currentNames = [...playerNames]
    if (numCount > currentNames.length) {
      // Add empty strings for new players
      while (currentNames.length < numCount) {
        currentNames.push('')
      }
    } else {
      // Remove extra players
      currentNames.splice(numCount)
    }
    setPlayerNames(currentNames)
  }

  const handlePlayerNameChange = (index: number, name: string) => {
    const newNames = [...playerNames]
    newNames[index] = name
    setPlayerNames(newNames)
  }

  const handleStart = () => {
    const validNames = playerNames.filter(name => name.trim() !== '')
    if (validNames.length === playerCount) {
      onSetupComplete(validNames)
    }
  }

  const isValid = playerNames.every(name => name.trim() !== '') && playerNames.length === playerCount

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Multiplayer Setup</CardTitle>
          <CardDescription>
            Set up your multiplayer game
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Player Count Selection */}
          <div className="space-y-2">
            <Label htmlFor="player-count">Number of Players</Label>
            <Select value={playerCount.toString()} onValueChange={handlePlayerCountChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select number of players" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2 Players</SelectItem>
                <SelectItem value="3">3 Players</SelectItem>
                <SelectItem value="4">4 Players</SelectItem>
                <SelectItem value="5">5 Players</SelectItem>
                <SelectItem value="6">6 Players</SelectItem>
                <SelectItem value="7">7 Players</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Player Names */}
          <div className="space-y-3">
            <Label>Player Names</Label>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {playerNames.map((name, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <Input
                    value={name}
                    onChange={(e) => handlePlayerNameChange(index, e.target.value)}
                    placeholder={`Player ${index + 1} name`}
                    className="flex-1"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={onBack}
              className="flex-1"
            >
              Back
            </Button>
            <Button
              onClick={handleStart}
              disabled={!isValid}
              className="flex-1 bg-gradient-to-r from-primary to-secondary"
            >
              Start Game
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}