import { MovieClip, MovieTitle } from "@shared/schema";

export async function fetchMovieClips(): Promise<MovieClip[]> {
  const response = await fetch('/api/movie-clips');
  
  if (!response.ok) {
    throw new Error('Failed to fetch movie clips');
  }

  return response.json();
}

export async function fetchMovieTitles(): Promise<MovieTitle[]> {
  const response = await fetch('/api/movie-titles');
  
  if (!response.ok) {
    throw new Error('Failed to fetch movie titles');
  }

  return response.json();
}

// Generate multiple choice options with fallback to hardcoded titles
export function generateMultipleChoiceOptions(movieTitles: MovieTitle[], correctTitle: string): string[] {
  // Fallback movie titles if database is empty
  const fallbackTitles = [
    "The Matrix", "Inception", "The Dark Knight", "Pulp Fiction", "The Godfather",
    "Forrest Gump", "The Shawshank Redemption", "Goodfellas", "The Lord of the Rings",
    "Star Wars", "Jurassic Park", "Titanic", "Avatar", "The Avengers", "Spider-Man",
    "Batman Begins", "Iron Man", "The Terminator", "Alien", "Blade Runner",
    "Die Hard", "Mission Impossible", "Fast & Furious", "John Wick", "Mad Max",
    "Gladiator", "Troy", "300", "Braveheart", "Saving Private Ryan"
  ];

  // Use movie titles from database if available, otherwise use fallback
  const availableTitles = movieTitles && movieTitles.length > 0 
    ? movieTitles.map(movie => movie.title)
    : fallbackTitles;

  // Get 3 random movie titles that aren't the correct answer
  const incorrectOptions = availableTitles
    .filter(title => title !== correctTitle)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  // Combine correct answer with incorrect options and shuffle
  const allOptions = [correctTitle, ...incorrectOptions];
  return allOptions.sort(() => Math.random() - 0.5);
}
