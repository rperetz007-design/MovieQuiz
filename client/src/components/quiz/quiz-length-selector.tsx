import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface QuizLengthSelectorProps {
  onSelectLength: (length: number) => void
}

export function QuizLengthSelector({ onSelectLength }: QuizLengthSelectorProps) {
  const options = [
    { length: 5, title: 'Flash Quiz', description: '5 questions - Lightning fast challenge' },
    { length: 10, title: 'Quick Quiz', description: '10 questions - Perfect for a quick challenge' },
    { length: 20, title: 'Standard Quiz', description: '20 questions - Test your movie knowledge' },
    { length: 50, title: 'Expert Quiz', description: '50 questions - For true movie buffs' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Choose Quiz Length</CardTitle>
          <CardDescription>
            Select how many questions you want to answer
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {options.map((option) => (
            <Button
              key={option.length}
              onClick={() => onSelectLength(option.length)}
              variant="outline"
              className="w-full h-auto p-4 flex flex-col items-start space-y-1 hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <div className="font-semibold text-lg">{option.title}</div>
              <div className="text-sm opacity-70">{option.description}</div>
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}