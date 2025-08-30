import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, User, Trophy } from 'lucide-react'
import { Link } from 'wouter'

interface GameModeSelectorProps {
  onSelectMode: (mode: 'single' | 'multiplayer') => void
}

export function GameModeSelector({ onSelectMode }: GameModeSelectorProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Choose Game Mode</CardTitle>
          <CardDescription>
            Select how you want to play the movie quiz
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={() => onSelectMode('single')}
            variant="outline"
            className="w-full h-auto p-6 flex flex-col items-center space-y-2 hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <User className="w-8 h-8" />
            <div className="text-center">
              <div className="font-semibold text-lg">Single Player</div>
              <div className="text-sm opacity-70">Play by yourself</div>
            </div>
          </Button>
          
          <Button
            onClick={() => onSelectMode('multiplayer')}
            variant="outline"
            className="w-full h-auto p-6 flex flex-col items-center space-y-2 hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <Users className="w-8 h-8" />
            <div className="text-center">
              <div className="font-semibold text-lg">Multiplayer</div>
              <div className="text-sm opacity-70">Play with friends (5-7 players)</div>
            </div>
          </Button>
          
          <div className="mt-2"></div>
          
          <Link href="/leaderboard">
            <Button
              variant="outline"
              className="w-full h-auto p-6 flex flex-col items-center space-y-2 hover:bg-secondary hover:text-secondary-foreground transition-colors"
            >
              <Trophy className="w-8 h-8" />
              <div className="text-center">
                <div className="font-semibold text-lg">Leaderboard</div>
                <div className="text-sm opacity-70">View rankings & stats</div>
              </div>
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}