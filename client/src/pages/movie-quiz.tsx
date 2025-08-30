import { useMovieQuiz } from '@/hooks/use-movie-quiz';
import { LoadingScreen } from '@/components/quiz/loading-screen';
import { QuizHeader } from '@/components/quiz/quiz-header';
import { QuizContainer } from '@/components/quiz/quiz-container';
import { AnswerFeedback } from '@/components/quiz/answer-feedback';
import { QuizComplete } from '@/components/quiz/quiz-complete';
import { SimpleAuth } from '@/components/auth/SimpleAuth';
import { QuizLengthSelector } from '@/components/quiz/quiz-length-selector';
import { GameModeSelector } from '@/components/game/game-mode-selector';
import { MultiplayerSetup } from '@/components/game/multiplayer-setup';
import { MultiplayerQuizComplete } from '@/components/game/multiplayer-quiz-complete';
import { PlayerTurnOverlay } from '@/components/game/player-turn-overlay';
import { useSimpleAuth } from '@/contexts/SimpleAuthContext';

export default function MovieQuiz() {
  const { user, loading: authLoading, login } = useSimpleAuth();
  const {
    quizState,
    isLoading,
    error,
    selectAnswer,
    submitAnswer,
    nextQuestion,
    restartQuiz,
    returnToMenu,
    skipQuestion,
    selectQuizLength,
    selectGameMode,
    setupMultiplayer,
    hidePlayerTurnOverlay,
  } = useMovieQuiz();

  if (authLoading) {
    return <LoadingScreen />;
  }

  // Show login screen if user is not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <SimpleAuth onLogin={login} />
      </div>
    );
  }

  // Show game mode selector
  if (quizState.showModeSelector) {
    return <GameModeSelector onSelectMode={selectGameMode} />;
  }

  // Show multiplayer setup
  if (quizState.showMultiplayerSetup) {
    return (
      <MultiplayerSetup 
        onSetupComplete={setupMultiplayer}
        onBack={() => selectGameMode('single')}
      />
    );
  }

  // Show quiz length selector if quiz length hasn't been selected
  if (quizState.showLengthSelector) {
    return <QuizLengthSelector onSelectLength={selectQuizLength} />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Quiz</h2>
          <p className="text-gray-600">
            Failed to load movie clips. Please check your connection and try again.
          </p>
        </div>
      </div>
    );
  }

  if (quizState.questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-600 mb-4">No Quiz Data Available</h2>
          <p className="text-gray-600">
            No movie clips found in the database. Please add some clips to start the quiz.
          </p>
        </div>
      </div>
    );
  }

  const isCorrect = quizState.selectedAnswer === quizState.questions[quizState.currentQuestion]?.correctAnswer;

  // Calculate question number per player in multiplayer mode
  const getQuestionNumberForPlayer = () => {
    if (quizState.gameMode === 'multiplayer' && quizState.players.length > 0) {
      // Each player gets the same set of questions, so we calculate which question this is for the current player
      // currentQuestion starts at 0, so for 2 players:
      // currentQuestion 0 -> Player 1, Question 1 (0/2 = 0, 0+1 = 1)
      // currentQuestion 1 -> Player 2, Question 1 (1/2 = 0, 0+1 = 1)
      // currentQuestion 2 -> Player 1, Question 2 (2/2 = 1, 1+1 = 2)
      const playerQuestionNumber = Math.floor(quizState.currentQuestion / quizState.players.length) + 1;
      return playerQuestionNumber;
    }
    return quizState.currentQuestion + 1;
  };

  // Check if this is the last question for the current player
  const isLastQuestion = () => {
    if (quizState.gameMode === 'multiplayer' && quizState.players.length > 0) {
      const playerQuestionNumber = Math.floor(quizState.currentQuestion / quizState.players.length) + 1;
      return playerQuestionNumber >= quizState.quizLength!;
    }
    return (quizState.currentQuestion + 1) >= (quizState.quizLength || quizState.questions.length);
  };

  // Calculate total questions per player in multiplayer mode
  const getQuestionsPerPlayer = () => {
    if (quizState.gameMode === 'multiplayer' && quizState.players.length > 0) {
      // Each player gets ALL the questions, not divided by player count
      return quizState.quizLength || quizState.questions.length;
    }
    return quizState.quizLength || quizState.questions.length;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <QuizHeader 
        score={quizState.gameMode === 'multiplayer' ? quizState.playerScores[quizState.players[quizState.currentPlayerIndex]] || 0 : quizState.score} 
        currentQuestion={getQuestionNumberForPlayer()}
        totalQuestions={getQuestionsPerPlayer()}
        currentPlayer={quizState.gameMode === 'multiplayer' ? quizState.players[quizState.currentPlayerIndex] : undefined}
        onReturnToMenu={returnToMenu}
      />
      
      {/* Player Turn Overlay */}
      <PlayerTurnOverlay 
        playerName={quizState.playerTurnName}
        show={quizState.showPlayerTurnOverlay}
        onComplete={hidePlayerTurnOverlay}
      />
      
      {quizState.isComplete ? (
        <div className="py-8">
          {quizState.gameMode === 'multiplayer' ? (
            <MultiplayerQuizComplete
              playerScores={quizState.players.map(player => ({
                name: player,
                score: quizState.playerScores[player] || 0
              }))}
              totalQuestions={quizState.quizLength || quizState.questions.length}
              onRestartQuiz={restartQuiz}
            />
          ) : (
            <QuizComplete
              score={quizState.score}
              totalQuestions={quizState.questions.length}
              onRestartQuiz={restartQuiz}
            />
          )}
        </div>
      ) : quizState.showFeedback ? (
        <div className="py-8">
          <AnswerFeedback
            isCorrect={isCorrect}
            correctAnswer={quizState.questions[quizState.currentQuestion].correctAnswer}
            onNextQuestion={nextQuestion}
            isLastQuestion={isLastQuestion()}
          />
        </div>
      ) : (
        <QuizContainer
          question={quizState.questions[quizState.currentQuestion]}
          currentQuestion={getQuestionNumberForPlayer()}
          totalQuestions={getQuestionsPerPlayer()}
          selectedAnswer={quizState.selectedAnswer}
          onSelectAnswer={selectAnswer}
          onSubmitAnswer={submitAnswer}
          onSkipQuestion={skipQuestion}
        />
      )}
      
      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                <span className="text-white text-sm">🎬</span>
              </div>
              <span className="text-xl font-bold text-foreground">Movie Quiz</span>
            </div>
            <p className="text-muted-foreground mb-4">Test your movie knowledge with audio clips from popular films</p>
            <div className="flex justify-center space-x-6 text-muted-foreground">
              <a href="#" className="hover:text-primary transition-colors">About</a>
              <a href="#" className="hover:text-primary transition-colors">Contact</a>
              <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
