// src/data.ts
export interface Movie {
  id: string;
  title: string;
  description?: string;
  year: string;
  duration: string;
  genre: string;
  rating: string;
  poster: string;
  bgImage: string;
  trailerId: string;
}

export const featuredMovie: Movie = {
  id: 'feat-1',
  title: "Dune: Part Two",
  description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
  year: "2024",
  duration: "2h 46m",
  genre: "Sci-Fi",
  rating: "PG-13",
  poster: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=500&q=80",
  bgImage: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1920&q=80",
  trailerId: "Way9Dexny3w"
};

export const trendingMovies: Movie[] = [
  {
    id: 'tr-1',
    title: "Civil War",
    year: "2024",
    duration: "1h 49m",
    genre: "Action",
    rating: "R",
    description: "A journey across a dystopian future America, following a team of military-embedded journalists as they race against time to reach DC.",
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80",
    bgImage: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1920&q=80",
    trailerId: "aDyQxtgKWbs"
  },
  {
    id: 'tr-2',
    title: "Godzilla x Kong",
    year: "2024",
    duration: "1h 55m",
    genre: "Sci-Fi",
    rating: "PG-13",
    description: "Two ancient titans, Godzilla and Kong, clash in an epic battle as humans unravel their intertwined origins and connection to Skull Island's mysteries.",
    poster: "https://images.unsplash.com/photo-1616530940355-351fabd9524b?auto=format&fit=crop&w=500&q=80",
    bgImage: "https://images.unsplash.com/photo-1616530940355-351fabd9524b?auto=format&fit=crop&w=1920&q=80",
    trailerId: "lV1OOlGwExM"
  },
  {
    id: 'tr-3',
    title: "Furiosa",
    year: "2024",
    duration: "2h 28m",
    genre: "Action",
    rating: "R",
    description: "The origin story of renegade warrior Furiosa before her encounter and team-up with Mad Max.",
    poster: "https://images.unsplash.com/photo-1535591732209-4b2a4730103f?auto=format&fit=crop&w=500&q=80",
    bgImage: "https://images.unsplash.com/photo-1535591732209-4b2a4730103f?auto=format&fit=crop&w=1920&q=80",
    trailerId: "XJMuhwVlca4"
  },
  {
    id: 'tr-4',
    title: "The Fall Guy",
    year: "2024",
    duration: "2h 06m",
    genre: "Comedy",
    rating: "PG-13",
    description: "A down-and-out stuntman must find the missing star of his ex-girlfriend's blockbuster film.",
    poster: "https://images.unsplash.com/photo-1595769816263-9b910be24d5f?auto=format&fit=crop&w=500&q=80",
    bgImage: "https://images.unsplash.com/photo-1595769816263-9b910be24d5f?auto=format&fit=crop&w=1920&q=80",
    trailerId: "j7jEpoCrR4s"
  }
];