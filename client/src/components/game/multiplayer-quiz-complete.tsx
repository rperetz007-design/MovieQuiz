import { Trophy, RotateCcw, Share, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'wouter';

interface PlayerScore {
  name: string;
  score: number;
}

interface MultiplayerQuizCompleteProps {
  playerScores: PlayerScore[];
  totalQuestions: number;
  onRestartQuiz: () => void;
}

export function MultiplayerQuizComplete({ playerScores, totalQuestions, onRestartQuiz }: MultiplayerQuizCompleteProps) {
  // Sort players by score (highest first)
  const sortedPlayers = [...playerScores].sort((a, b) => b.score - a.score);
  
  const winner = sortedPlayers[0];
  const winnerPercentage = Math.round((winner.score / totalQuestions) * 100);

  const getPositionEmoji = (index: number) => {
    switch (index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return `#${index + 1}`;
    }
  };

  const handleShare = () => {
    const results = sortedPlayers.map((player, index) => 
      `${getPositionEmoji(index)} ${player.name}: ${player.score}/${totalQuestions}`
    ).join('\n');
    
    if (navigator.share) {
      navigator.share({
        title: 'Movie Quiz Multiplayer Results',
        text: `Movie Quiz Results:\n${results}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(`Movie Quiz Results:\n${results}\n${window.location.href}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <Card className="overflow-hidden shadow-xl">
        <div className="bg-gradient-to-r from-primary to-secondary p-6 md:p-8 text-white text-center">
          <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="text-3xl" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Game Complete!</h2>
          <p className="text-white text-opacity-90 text-lg mb-4">
            🎉 Congratulations {winner.name}! 🎉
          </p>
          <div className="text-xl font-semibold">
            Winner: {winner.score}/{totalQuestions} ({winnerPercentage}%)
          </div>
        </div>
        
        <CardContent className="p-6 md:p-8">
          <h3 className="text-xl font-bold mb-6 text-center">Final Leaderboard</h3>
          
          <div className="space-y-3 mb-8">
            {sortedPlayers.map((player, index) => {
              const percentage = Math.round((player.score / totalQuestions) * 100);
              const isWinner = index === 0;
              
              return (
                <div
                  key={player.name}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 ${
                    isWinner 
                      ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-300' 
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl font-bold">
                      {getPositionEmoji(index)}
                    </div>
                    <div>
                      <div className={`font-semibold ${isWinner ? 'text-yellow-800' : 'text-foreground'}`}>
                        {player.name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {percentage}% accuracy
                      </div>
                    </div>
                  </div>
                  <div className={`text-right ${isWinner ? 'text-yellow-800' : 'text-foreground'}`}>
                    <div className="text-2xl font-bold">{player.score}</div>
                    <div className="text-sm text-muted-foreground">out of {totalQuestions}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={onRestartQuiz}
              className="px-8 py-3 bg-gradient-to-r from-primary to-secondary hover:shadow-lg transition-all transform hover:scale-105"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              New Game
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
              Share Results
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}