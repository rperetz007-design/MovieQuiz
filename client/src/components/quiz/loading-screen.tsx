import { Film } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mb-4 animate-pulse mx-auto">
          <Film className="text-white text-2xl" />
        </div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Loading Movie Clips...</h2>
        <p className="text-muted-foreground">Preparing your quiz experience</p>
        <div className="mt-4">
          <div className="w-48 h-2 bg-gray-200 rounded-full mx-auto">
            <div className="h-2 bg-gradient-to-r from-primary to-secondary rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
