import { Trophy, RotateCcw, Share, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'wouter';

interface QuizCompleteProps {
  score: number;
  totalQuestions: number;
  onRestartQuiz: () => void;
}

export function QuizComplete({ score, totalQuestions, onRestartQuiz }: QuizCompleteProps) {
  const scorePercentage = Math.round((score / totalQuestions) * 100);

  const getPerformanceData = () => {
    if (scorePercentage >= 80) {
      return {
        title: "Movie Expert!",
        message: "Outstanding! You're a true movie connoisseur.",
        stars: 5
      };
    } else if (scorePercentage >= 60) {
      return {
        title: "Movie Buff!",
        message: "Great job! You really know your movies.",
        stars: 4
      };
    } else {
      return {
        title: "Movie Fan!",
        message: "Good effort! Keep watching more movies.",
        stars: 3
      };
    }
  };

  const performance = getPerformanceData();

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Movie Quiz Results',
        text: `I scored ${score} out of ${totalQuestions} on the Movie Quiz!`,
        url: window.location.href,
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(`I scored ${score} out of ${totalQuestions} on the Movie Quiz! ${window.location.href}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <Card className="overflow-hidden shadow-xl">
        <div className="bg-gradient-to-r from-primary to-secondary p-8 text-white text-center">
          <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="text-4xl" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Quiz Complete!</h2>
          <p className="text-white text-opacity-90 text-lg">Congratulations on finishing the movie quiz</p>
        </div>
        
        <CardContent className="p-8 text-center">
          <div className="mb-8">
            <div className="text-6xl font-bold text-primary mb-2">{score}</div>
            <div className="text-xl text-muted-foreground">out of {totalQuestions} questions</div>
            <div className="text-lg text-foreground mt-2">
              {scorePercentage}% accuracy
            </div>
          </div>

          {/* Performance Message */}
          <div className="mb-8 p-4 bg-blue-50 rounded-xl">
            <div className="flex items-center justify-center space-x-2 mb-2">
              {Array.from({ length: 5 }, (_, i) => (
                <div
                  key={i}
                  className={`w-6 h-6 rounded-full ${
                    i < performance.stars ? 'bg-yellow-400' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">{performance.title}</h3>
            <p className="text-muted-foreground">{performance.message}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={onRestartQuiz}
              className="px-8 py-3 bg-gradient-to-r from-primary to-secondary hover:shadow-lg transition-all transform hover:scale-105"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Choose New Quiz Length
            </Button>
            <Link href="/leaderboard">
              <Button
                variant="outline"
                className="px-8 py-3"
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                View Leaderboard
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={handleShare}
              className="px-8 py-3"
            >
              <Share className="mr-2 h-4 w-4" />
              Share Score
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
