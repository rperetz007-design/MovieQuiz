import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { fetchMovieClips, fetchMovieTitles, generateMultipleChoiceOptions } from '@/lib/supabase';
import { MovieClip, MovieTitle } from '@shared/schema';
import { useSimpleAuth } from '@/contexts/SimpleAuthContext';
import { apiRequest } from '@/lib/queryClient';

export interface QuizQuestion {
  clip: MovieClip;
  options: string[];
  correctAnswer: string;
}

export interface QuizState {
  currentQuestion: number;
  score: number;
  selectedAnswer: string | null;
  showFeedback: boolean;
  isComplete: boolean;
  questions: QuizQuestion[];
  quizLength: number | null;
  showLengthSelector: boolean;
  gameMode: 'single' | 'multiplayer' | null;
  showModeSelector: boolean;
  showMultiplayerSetup: boolean;
  players: string[];
  currentPlayerIndex: number;
  playerScores: { [playerName: string]: number };
  showPlayerTurnOverlay: boolean;
  playerTurnName: string;
}

export function useMovieQuiz() {
  const { user } = useSimpleAuth();
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestion: 0,
    score: 0,
    selectedAnswer: null,
    showFeedback: false,
    isComplete: false,
    questions: [],
    quizLength: null,
    showLengthSelector: false,
    gameMode: null,
    showModeSelector: true,
    showMultiplayerSetup: false,
    players: [],
    currentPlayerIndex: 0,
    playerScores: {},
    showPlayerTurnOverlay: false,
    playerTurnName: '',
  });

  // Mutation to save user scores
  const saveScoreMutation = useMutation({
    mutationFn: async ({ clipId, answer, isCorrect, playerName }: { clipId: number; answer: string; isCorrect: boolean; playerName?: string }) => {
      // Use the current player name if in multiplayer mode, otherwise use the logged-in user
      const username = playerName || (user?.name) || 'Unknown User';
      
      const response = await fetch('/api/user-scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          clip_id: clipId,
          answer,
          is_correct: isCorrect,
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Score saving failed:', response.status, errorText);
        throw new Error(`Failed to save score: ${response.status}`);
      }
      
      return response.json();
    },
    onError: (error) => {
      console.error('Error saving score:', error);
      // Don't throw here, just log the error to prevent unhandled rejections
    },
    onSuccess: () => {
      console.log('Score saved successfully');
    },
  });

  const { data: clips, isLoading: clipsLoading, error: clipsError } = useQuery<MovieClip[]>({
    queryKey: ['/api/movie-clips'],
    queryFn: fetchMovieClips,
  });

  const { data: movieTitles, isLoading: titlesLoading, error: titlesError } = useQuery<MovieTitle[]>({
    queryKey: ['/api/movie-titles'],
    queryFn: fetchMovieTitles,
  });

  const isLoading = clipsLoading || titlesLoading;
  const error = clipsError || titlesError;

  // Fisher-Yates shuffle algorithm to randomize array order
  const shuffleArray = <T>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Initialize quiz when clips are loaded and quiz length is selected
  useEffect(() => {
    if (clips && clips.length > 0 && quizState.quizLength && !quizState.showLengthSelector) {
      try {
        // Randomize the order of clips
        const shuffledClips = shuffleArray(clips);
        
        // In multiplayer mode, each player answers ALL questions, so we need quizLength * players.length total questions
        const totalQuestionsNeeded = quizState.gameMode === 'multiplayer' 
          ? quizState.quizLength * quizState.players.length
          : quizState.quizLength;
        
        // Take the required number of questions
        const limitedClips = shuffledClips.slice(0, totalQuestionsNeeded);
        
        const questions: QuizQuestion[] = limitedClips.map(clip => ({
          clip,
          options: generateMultipleChoiceOptions(movieTitles || [], clip.correct_title),
          correctAnswer: clip.correct_title,
        }));

        setQuizState(prev => ({
          ...prev,
          questions,
          // Show initial player overlay for multiplayer mode
          showPlayerTurnOverlay: prev.gameMode === 'multiplayer',
          playerTurnName: prev.gameMode === 'multiplayer' ? prev.players[0] : '',
        }));
      } catch (error) {
        console.error('Error initializing quiz:', error);
      }
    }
  }, [clips, movieTitles, quizState.quizLength, quizState.showLengthSelector, quizState.gameMode, quizState.players.length]);

  const selectAnswer = (answer: string) => {
    setQuizState(prev => ({
      ...prev,
      selectedAnswer: answer,
    }));
  };

  const submitAnswer = () => {
    if (!quizState.selectedAnswer) return;

    const currentQuestion = quizState.questions[quizState.currentQuestion];
    const isCorrect = quizState.selectedAnswer === currentQuestion.correctAnswer;
    
    if (quizState.gameMode === 'multiplayer') {
      // Update current player's score
      const currentPlayer = quizState.players[quizState.currentPlayerIndex];
      if (isCorrect) {
        setQuizState(prev => ({
          ...prev,
          playerScores: {
            ...prev.playerScores,
            [currentPlayer]: prev.playerScores[currentPlayer] + 1
          }
        }));
      }

      // Save score to backend for current player
      saveScoreMutation.mutate({
        clipId: currentQuestion.clip.id,
        answer: quizState.selectedAnswer,
        isCorrect,
        playerName: currentPlayer,
      });
    } else {
      // Single player mode
      if (isCorrect) {
        setQuizState(prev => ({ ...prev, score: prev.score + 1 }));
      }

      // Save score to backend
      saveScoreMutation.mutate({
        clipId: currentQuestion.clip.id,
        answer: quizState.selectedAnswer,
        isCorrect,
      });
    }
    
    setQuizState(prev => ({
      ...prev,
      showFeedback: true,
    }));
  };

  const selectGameMode = (mode: 'single' | 'multiplayer') => {
    setQuizState(prev => ({
      ...prev,
      gameMode: mode,
      showModeSelector: false,
      showMultiplayerSetup: mode === 'multiplayer',
      showLengthSelector: mode === 'single',
    }));
  };

  const setupMultiplayer = (players: string[]) => {
    const playerScores: { [playerName: string]: number } = {};
    players.forEach(player => {
      playerScores[player] = 0;
    });

    setQuizState(prev => ({
      ...prev,
      players,
      playerScores,
      showMultiplayerSetup: false,
      showLengthSelector: true,
    }));
  };

  const selectQuizLength = (length: number) => {
    setQuizState(prev => ({
      ...prev,
      quizLength: length,
      showLengthSelector: false,
    }));
  };

  const nextQuestion = () => {
    if (quizState.gameMode === 'multiplayer') {
      // Calculate how many questions the current player has answered so far
      const currentPlayerQuestionNumber = Math.floor(quizState.currentQuestion / quizState.players.length) + 1;
      
      // Check if the current player just finished their last question
      if (currentPlayerQuestionNumber >= quizState.quizLength!) {
        // Current player has completed all questions, so quiz is complete
        setQuizState(prev => ({
          ...prev,
          selectedAnswer: null,
          showFeedback: false,
          isComplete: true,
        }));
        return; // Exit early to prevent further state updates
      }
      
      // Move to next question
      const nextIndex = quizState.currentQuestion + 1;
      const nextPlayerIndex = (quizState.currentPlayerIndex + 1) % quizState.players.length;
      const nextPlayerName = quizState.players[nextPlayerIndex];
      
      setQuizState(prev => ({
        ...prev,
        currentQuestion: nextIndex,
        currentPlayerIndex: nextPlayerIndex,
        selectedAnswer: null,
        showFeedback: false,
        isComplete: false,
        showPlayerTurnOverlay: true,
        playerTurnName: nextPlayerName,
      }));
    } else {
      // Single player mode
      const nextIndex = quizState.currentQuestion + 1;
      const isLastQuestion = nextIndex >= (quizState.quizLength || quizState.questions.length);
      
      setQuizState(prev => ({
        ...prev,
        currentQuestion: isLastQuestion ? prev.currentQuestion : nextIndex,
        selectedAnswer: null,
        showFeedback: false,
        isComplete: isLastQuestion,
      }));
    }
  };

  const hidePlayerTurnOverlay = () => {
    setQuizState(prev => ({
      ...prev,
      showPlayerTurnOverlay: false,
    }));
  };

  const restartQuiz = () => {
    // Reset to mode selector to allow choosing a new game mode
    setQuizState(prev => ({
      ...prev,
      currentQuestion: 0,
      score: 0,
      selectedAnswer: null,
      showFeedback: false,
      isComplete: false,
      questions: [],
      quizLength: null,
      showLengthSelector: false,
      gameMode: null,
      showModeSelector: true,
      showMultiplayerSetup: false,
      players: [],
      currentPlayerIndex: 0,
      playerScores: {},
      showPlayerTurnOverlay: false,
      playerTurnName: '',
    }));
  };

  const returnToMenu = () => {
    // Reset to mode selector to allow choosing single or multiplayer
    setQuizState(prev => ({
      ...prev,
      currentQuestion: 0,
      score: 0,
      selectedAnswer: null,
      showFeedback: false,
      isComplete: false,
      questions: [],
      quizLength: null,
      showLengthSelector: false,
      gameMode: null,
      showModeSelector: true,
      showMultiplayerSetup: false,
      players: [],
      currentPlayerIndex: 0,
      playerScores: {},
      showPlayerTurnOverlay: false,
      playerTurnName: '',
    }));
  };

  const skipQuestion = () => {
    nextQuestion();
  };

  return {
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
  };
}
