import { Film, LogOut } from 'lucide-react';
import { useSimpleAuth } from '@/contexts/SimpleAuthContext';
import { Button } from '@/components/ui/button';

interface QuizHeaderProps {
  score: number;
  currentQuestion?: number;
  totalQuestions?: number;
  currentPlayer?: string;
  onReturnToMenu?: () => void;
}

export function QuizHeader({ score, currentQuestion, totalQuestions, currentPlayer, onReturnToMenu }: QuizHeaderProps) {
  const { user, logout } = useSimpleAuth();

  // Use currentPlayer if provided (multiplayer mode), otherwise use user.name
  const displayName = currentPlayer || user?.name;

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-4xl mx-auto px-4 py-3 md:py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 md:space-x-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Film className="text-white text-sm md:text-lg" />
            </div>
            <div>
              <h1 className="text-lg md:text-2xl font-bold text-foreground">Movie Quiz</h1>
              <p className="text-xs md:text-sm text-muted-foreground hidden sm:block">Guess the movie from audio clips</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 md:space-x-6">
            {currentQuestion !== undefined && totalQuestions !== undefined && (
              <div className="text-right">
                <div className="text-xs md:text-sm text-muted-foreground">Progress</div>
                <div className="text-lg md:text-2xl font-bold text-primary">{currentQuestion} of {totalQuestions}</div>
              </div>
            )}
            <div className="text-right">
              <div className="text-xs md:text-sm text-muted-foreground">Score</div>
              <div className="text-lg md:text-2xl font-bold text-primary">{score}</div>
            </div>
            <div className="flex items-center space-x-2 md:space-x-3">
              <div className="text-right hidden sm:block">
                <div className="text-xs md:text-sm text-muted-foreground">
                  {currentPlayer ? 'Current Player' : 'Player'}
                </div>
                <div className="text-sm md:text-base font-semibold">{displayName}</div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={onReturnToMenu || logout}
                className="flex items-center space-x-1 text-xs md:text-sm px-2 py-1 md:px-3 md:py-2"
              >
                <LogOut className="w-3 h-3 md:w-4 md:h-4" />
                <span className="hidden sm:inline">{onReturnToMenu ? 'Main Menu' : 'Logout'}</span>
                <span className="sm:hidden">Menu</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
