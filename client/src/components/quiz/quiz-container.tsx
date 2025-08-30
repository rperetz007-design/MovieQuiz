import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { QuizQuestion } from '@/hooks/use-movie-quiz';

interface QuizContainerProps {
  question: QuizQuestion;
  currentQuestion: number;
  totalQuestions: number;
  selectedAnswer: string | null;
  onSelectAnswer: (answer: string) => void;
  onSubmitAnswer: () => void;
  onSkipQuestion: () => void;
}

export function QuizContainer({
  question,
  currentQuestion,
  totalQuestions,
  selectedAnswer,
  onSelectAnswer,
  onSubmitAnswer,
  onSkipQuestion,
}: QuizContainerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  const progressPercentage = Math.min((currentQuestion / totalQuestions) * 100, 100);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Reset states when audio URL changes
    setIsLoading(true);
    setAudioError(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      setIsLoading(false);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    const handleError = (e: Event) => {
      setIsLoading(false);
      setIsPlaying(false);
      setAudioError('Failed to load audio clip. This clip may not be available.');
      console.error('Audio error:', e);
    };

    const handleCanPlay = () => {
      setIsLoading(false);
      setAudioError(null);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);

    // Try to load the audio
    audio.load();

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, [question.clip.audio_url]);

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || audioError) return;

    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error playing audio:', error);
      setAudioError('Failed to play audio clip. This clip may not be available.');
      setIsPlaying(false);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const audioProgress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <main className="max-w-4xl mx-auto px-4 py-4 md:py-8">
      {/* Progress Bar */}
      <div className="mb-4 md:mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-muted-foreground">
            Question {currentQuestion} of {totalQuestions}
          </span>
          <span className="text-sm font-medium text-muted-foreground">
            {Math.round(progressPercentage)}% Complete
          </span>
        </div>
        <Progress value={progressPercentage} className="h-3" />
      </div>

      {/* Quiz Card */}
      <Card className="mb-4 md:mb-8 overflow-hidden shadow-xl">
        {/* Audio Section */}
        <div className="bg-gradient-to-r from-primary to-secondary p-3 md:p-6 text-white">
          <div className="text-center">
            <h2 className="text-lg md:text-2xl font-bold">Listen to the Audio Clip</h2>
            
            {/* Audio Player */}
            <div className="mt-3 md:mt-4 bg-white bg-opacity-10 rounded-xl p-2 md:p-3">
              <audio
                ref={audioRef}
                src={question.clip.audio_url}
                preload="metadata"
                className="hidden"
              />
              
              {/* Error State */}
              {audioError && (
                <div className="text-center text-red-200 mb-3">
                  <p className="font-medium text-sm">⚠️ Audio Error</p>
                  <p className="text-xs">{audioError}</p>
                  <p className="text-xs mt-1">You can still answer based on the options below</p>
                </div>
              )}
              
              {/* Loading State */}
              {isLoading && !audioError && (
                <div className="text-center text-white text-opacity-80 mb-3">
                  <p className="font-medium text-sm">Loading audio...</p>
                </div>
              )}
              
              {/* Custom Audio Controls */}
              <div className="flex items-center justify-center space-x-3 mt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={togglePlayPause}
                  disabled={audioError || isLoading}
                  className="w-10 h-10 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="text-lg" />
                  ) : (
                    <Play className="text-lg" />
                  )}
                </Button>
                <div className="flex-1 max-w-xs">
                  <div className="relative">
                    <div className="w-full h-1.5 bg-white bg-opacity-20 rounded-full">
                      <div
                        className="h-1.5 bg-white rounded-full transition-all duration-200"
                        style={{ width: `${audioProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="text-xs font-medium">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Question Section */}
        <CardContent className="p-3 md:p-6">
          <div className="text-center mb-3 md:mb-4">
            <h3 className="text-base md:text-xl font-bold text-foreground">Which movie is this from?</h3>
          </div>

          <div className="space-y-3">
            {question.options.map((option, index) => (
              <Button
                key={index}
                variant="outline"
                className={`w-full p-3 h-auto text-left justify-start transition-all duration-200 ${
                  selectedAnswer === option
                    ? 'border-primary bg-blue-50 border-2'
                    : 'border-gray-200 bg-gray-50 hover:bg-blue-50 hover:border-primary'
                }`}
                onClick={() => onSelectAnswer(option)}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm ${
                    selectedAnswer === option
                      ? 'bg-primary text-white'
                      : 'bg-primary text-white group-hover:bg-blue-600'
                  }`}>
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span className="text-base md:text-lg font-medium text-foreground">{option}</span>
                </div>
              </Button>
            ))}
          </div>

          {/* Special message for audio errors */}
          {audioError && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 mt-4">
              <p className="text-blue-800 font-medium text-sm">💡 Tip: Even without audio, you can still try to guess!</p>
              <p className="text-blue-600 text-xs mt-1">
                Look at the movie options and use your movie knowledge to make your best guess.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-200 gap-3">
            <Button
              variant="outline"
              onClick={onSkipQuestion}
              className="px-3 py-2 text-sm md:px-4 md:py-2"
            >
              <SkipForward className="mr-1 h-3 w-3 md:mr-2 md:h-4 md:w-4" />
              <span className="hidden sm:inline">{audioError ? 'Skip (Audio Failed)' : 'Skip Question'}</span>
              <span className="sm:hidden">Skip</span>
            </Button>
            <Button
              onClick={onSubmitAnswer}
              disabled={!selectedAnswer}
              className="px-4 py-2 text-sm md:px-6 md:py-2 bg-gradient-to-r from-primary to-secondary hover:shadow-lg transition-all transform hover:scale-105"
            >
              <Check className="mr-1 h-3 w-3 md:mr-2 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Submit Answer</span>
              <span className="sm:hidden">Submit</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
