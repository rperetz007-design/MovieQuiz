import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Users } from 'lucide-react';

interface PlayerTurnOverlayProps {
  playerName: string;
  onComplete: () => void;
  show: boolean;
}

export function PlayerTurnOverlay({ playerName, onComplete, show }: PlayerTurnOverlayProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onComplete, 300); // Wait for fade out animation
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!show && !isVisible) return null;

  return (
    <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity duration-300 ${
      isVisible ? 'opacity-100' : 'opacity-0'
    }`}>
      <Card className={`max-w-md mx-4 transform transition-all duration-300 ${
        isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
      }`}>
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="text-white text-2xl" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            {playerName}'s Turn
          </h2>
          <p className="text-muted-foreground">
            Get ready to answer the next question!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}