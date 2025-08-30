import { Check, X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface AnswerFeedbackProps {
  isCorrect: boolean;
  correctAnswer: string;
  onNextQuestion: () => void;
  isLastQuestion?: boolean;
}

export function AnswerFeedback({ isCorrect, correctAnswer, onNextQuestion, isLastQuestion = false }: AnswerFeedbackProps) {
  return (
    <div className="max-w-4xl mx-auto px-4">
      <Card className={`mb-8 overflow-hidden shadow-xl border-l-4 ${
        isCorrect ? 'border-green-500' : 'border-red-500'
      }`}>
        <div className={`bg-gradient-to-r p-6 text-white ${
          isCorrect ? 'from-green-500 to-green-400' : 'from-red-500 to-red-400'
        }`}>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              {isCorrect ? (
                <Check className="text-2xl" />
              ) : (
                <X className="text-2xl" />
              )}
            </div>
            <div>
              <h3 className="text-2xl font-bold">
                {isCorrect ? 'Correct!' : 'Incorrect'}
              </h3>
              <p className="text-white text-opacity-90">
                {isCorrect ? 'Great job! You got it right.' : "Don't worry, keep trying!"}
              </p>
            </div>
          </div>
        </div>
        <CardContent className="p-6">
          <div className="text-center">
            <p className="text-lg text-foreground mb-2">The correct answer was:</p>
            <h4 className="text-2xl font-bold text-foreground mb-4">{correctAnswer}</h4>
            <p className="text-muted-foreground">
              {isCorrect ? '+1 point added to your score!' : 'Better luck on the next question!'}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button
          onClick={onNextQuestion}
          className="px-8 py-3 bg-gradient-to-r from-primary to-secondary hover:shadow-lg transition-all transform hover:scale-105"
        >
          <ArrowRight className="mr-2 h-4 w-4" />
          {isLastQuestion ? 'Finish' : 'Next Question'}
        </Button>
      </div>
    </div>
  );
}
