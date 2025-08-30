import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Trophy, Medal, Award, TrendingUp, Clock, Target } from "lucide-react";
import { Link } from "wouter";
import { useSimpleAuth } from "@/contexts/SimpleAuthContext";
import { LeaderboardPlayer, PlayerRankData } from "@shared/schema";

interface LeaderboardProps {
  currentPlayer?: string;
  showBackButton?: boolean;
}

export default function Leaderboard({ currentPlayer, showBackButton = true }: LeaderboardProps) {
  const { user } = useSimpleAuth();
  const playerToShow = currentPlayer || (user?.name);
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery<LeaderboardPlayer[]>({
    queryKey: ["/api/leaderboard"],
  });

  const { data: playerRank } = useQuery<PlayerRankData>({
    queryKey: ["/api/player-rank", playerToShow],
    enabled: !!playerToShow,
  });

  if (leaderboardLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  if (!leaderboard) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No leaderboard data available</p>
          {showBackButton && (
            <Link href="/">
              <Button>Back to Menu</Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return <span className="h-6 w-6 flex items-center justify-center text-sm font-bold text-gray-600">#{rank}</span>;
    }
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return "bg-yellow-100 text-yellow-800 border-yellow-300";
    if (rank === 2) return "bg-gray-100 text-gray-800 border-gray-300";
    if (rank === 3) return "bg-amber-100 text-amber-800 border-amber-300";
    return "bg-blue-100 text-blue-800 border-blue-300";
  };

  const topPlayers = leaderboard.slice(0, 10);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🏆 Leaderboard</h1>
          <p className="text-gray-600">See how you rank among all movie quiz champions</p>
        </div>

        {/* Current Player Stats */}
        {playerToShow && playerRank && (
          <Card className="mb-6 border-2 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Your Ranking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">#{playerRank.rank}</div>
                  <div className="text-sm text-gray-600">Rank</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{playerRank.totalScore}</div>
                  <div className="text-sm text-gray-600">Total Score</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{playerRank.accuracy.toFixed(1)}%</div>
                  <div className="text-sm text-gray-600">Accuracy</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">Top {playerRank.topPercentile}%</div>
                  <div className="text-sm text-gray-600">Percentile</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Top 10 Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Top Players
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-0">
              {topPlayers.map((player, index) => (
                <div key={player.username}>
                  <div className={`p-4 flex items-center justify-between ${
                    player.username === playerToShow ? 'bg-blue-50 border-l-4 border-blue-400' : ''
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-12">
                        {getRankIcon(player.rank)}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 flex items-center gap-2">
                          {player.username}
                          {player.username === playerToShow && (
                            <Badge variant="outline" className="text-xs">You</Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            {player.correctAnswers}/{player.totalQuestions} correct
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(player.lastPlayed).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-gray-900">{player.totalScore}</div>
                      <div className="text-sm text-gray-600">{player.accuracy.toFixed(1)}% accuracy</div>
                    </div>
                  </div>
                  {index < topPlayers.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* All Players Summary */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Competition Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">{leaderboard.length}</div>
                <div className="text-sm text-gray-600">Total Players</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {Math.round(leaderboard.reduce((sum, p) => sum + p.accuracy, 0) / leaderboard.length)}%
                </div>
                <div className="text-sm text-gray-600">Average Accuracy</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {leaderboard.reduce((sum, p) => sum + p.totalQuestions, 0)}
                </div>
                <div className="text-sm text-gray-600">Total Questions Answered</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center gap-4">
          {showBackButton && (
            <Link href="/">
              <Button variant="outline" size="lg">
                Back to Menu
              </Button>
            </Link>
          )}
          <Link href="/movie-quiz">
            <Button size="lg">
              Play Quiz
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}