// src/App.tsx
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  Play, Plus, ChevronLeft, ChevronRight, Search, User, X, Film, 
  Heart, Share2, Star, TrendingUp, MonitorPlay, Calendar, Grid, 
  Download, Eye, Pause, Info, Cast, Music, Newspaper, Trophy,
  Radio, Mic2, Headphones, Activity, Timer, MapPin
} from 'lucide-react';
import { featuredMovie, trendingMovies, type Movie } from './data';

// Updated categories with Music and Sport News
const categories = [
  'Home', 'Film Zinyarwanda', 'Comedy', 'Indian Movies', 'Drama',
  'Action Movie', 'Izakunze', 'Imbirimbo ziri', 'Hit', 'Music', 'Sport News'
];

// Extended Movie type to handle sport news
interface ContentItem extends Movie {
  type?: 'movie' | 'music' | 'sport';
  artist?: string;
  album?: string;
  plays?: string;
  team1?: string;
  team2?: string;
  score?: string;
  league?: string;
  matchTime?: string;
  isLive?: boolean;
}

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Home');
  const [scrolled, setScrolled] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // Action popup states
  const [actionMovie, setActionMovie] = useState<ContentItem | null>(null);
  const [showActionPopup, setShowActionPopup] = useState(false);
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });
  const [popupAnimating, setPopupAnimating] = useState(false);

  // HERO CAROUSEL STATE
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroTransitioning, setHeroTransitioning] = useState(false);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroProgress, setHeroProgress] = useState(0);
  const heroTimerRef = useRef<number | null>(null);
  const heroProgressRef = useRef<number | null>(null);
  const HERO_INTERVAL = 6000;

  const [selectedMovie, setSelectedMovie] = useState<ContentItem>(() => ({
    ...featuredMovie,
    description: featuredMovie.description || "A cinematic masterpiece that redefines the genre.",
  }));

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const autoScrollRef = useRef<number | null>(null);

  const baseExtendedMovies = useMemo(() => {
    return [...trendingMovies, ...trendingMovies, ...trendingMovies].map((movie, index) => ({
      ...movie,
      id: `${movie.id}-ext-${index}`,
      title: index % 2 === 0 ? movie.title : `${movie.title}: Chapter ${index}`,
      trailerId: "kpGo2_d3oYE",
      type: 'movie' as const
    }));
  }, []);

  // Music content data
  const musicContent = useMemo(() => {
    const musicTracks = [
      { title: "Amahoro", artist: "Meddy", album: "Love & Life", plays: "2.5M" },
      { title: "Slowly", artist: "Bruce Melodie", album: "Singles", plays: "4.1M" },
      { title: "Ikinya Mama", artist: "The Ben", album: "African Voice", plays: "1.8M" },
      { title: "Ndagukunda", artist: "Charly & Nina", album: "Duets", plays: "3.2M" },
      { title: "Izina Ryawe", artist: "Tom Close", album: "Acoustic", plays: "2.9M" },
      { title: "Nzibumbira", artist: "Israel Mbonyi", album: "Gospel Hits", plays: "5.6M" },
      { title: "Iwacu", artist: "Butera Knowless", album: "Roots", plays: "1.2M" },
      { title: "Closer", artist: "Kivumbi King", album: "New Era", plays: "890K" },
      { title: "Inzozi", artist: "Riderman", album: "Dreams", plays: "2.1M" },
      { title: "Umutima Wanjye", artist: "Alyn Sano", album: "Heart", plays: "1.5M" },
      { title: "Fire", artist: "Bruce Melodie", album: "Hot", plays: "3.8M" },
      { title: "Rwanda Nziza", artist: "Cecile Kayirebwa", album: "Heritage", plays: "4.2M" },
    ];
    
    const musicIds = ["dQw4w9WgXcQ", "kpGo2_d3oYE", "vU8dCYocuyI", "K0eDlFX9GMc", "fB63ztKnGvo", "OPf0YbXqDm0"];
    
    return musicTracks.map((track, i) => ({
      id: `music-${i}`,
      title: track.title,
      artist: track.artist,
      album: track.album,
      plays: track.plays,
      year: "2024",
      duration: `${3 + (i % 3)}:${(i * 7) % 60 < 10 ? '0' : ''}${(i * 7) % 60}`,
      rating: "Music",
      genre: "Music",
      type: 'music' as const,
      poster: `https://images.unsplash.com/photo-${[
        '1511671782779-c97d3d27a1d4',
        '1493225255756-d9584f8606e9',
        '1470225620780-dba8ba36b745',
        '1514525253440-b393452e3383',
        '1459749411175-04bf5292ceea',
        '1504898770365-14faca6a7320'
      ][i % 6]}?auto=format&fit=crop&w=500&q=80`,
      bgImage: "https://images.unsplash.com/photo-1514525253440-b393452e3383?auto=format&fit=crop&w=1920&q=80",
      description: `${track.title} by ${track.artist} - From the album "${track.album}". Stream now and enjoy the best of Rwandan music.`,
      trailerId: musicIds[i % musicIds.length]
    }));
  }, []);

  // Sport News content data
  const sportNewsContent = useMemo(() => {
    const sportNews = [
      { team1: "APR FC", team2: "Rayon Sports", score: "2 - 1", league: "Rwanda Premier League", matchTime: "FT", isLive: false },
      { team1: "Arsenal", team2: "Man City", score: "1 - 1", league: "Premier League", matchTime: "LIVE 67'", isLive: true },
      { team1: "Real Madrid", team2: "Barcelona", score: "3 - 2", league: "La Liga", matchTime: "FT", isLive: false },
      { team1: "Rwanda", team2: "Nigeria", score: "0 - 0", league: "AFCON Qualifiers", matchTime: "LIVE 23'", isLive: true },
      { team1: "Bayern Munich", team2: "Dortmund", score: "4 - 1", league: "Bundesliga", matchTime: "FT", isLive: false },
      { team1: "PSG", team2: "Marseille", score: "2 - 0", league: "Ligue 1", matchTime: "FT", isLive: false },
      { team1: "Juventus", team2: "AC Milan", score: "1 - 2", league: "Serie A", matchTime: "FT", isLive: false },
      { team1: "Liverpool", team2: "Chelsea", score: "0 - 0", league: "Premier League", matchTime: "LIVE 45+2'", isLive: true },
      { team1: "Kiyovu SC", team2: "Police FC", score: "1 - 0", league: "Rwanda Premier League", matchTime: "FT", isLive: false },
      { team1: "Inter Miami", team2: "LA Galaxy", score: "3 - 1", league: "MLS", matchTime: "FT", isLive: false },
      { team1: "Man United", team2: "Tottenham", score: "2 - 2", league: "Premier League", matchTime: "FT", isLive: false },
      { team1: "Atletico", team2: "Sevilla", score: "1 - 0", league: "La Liga", matchTime: "LIVE 78'", isLive: true },
    ];
    
    return sportNews.map((match, i) => ({
      id: `sport-${i}`,
      title: `${match.team1} vs ${match.team2}`,
      team1: match.team1,
      team2: match.team2,
      score: match.score,
      league: match.league,
      matchTime: match.matchTime,
      isLive: match.isLive,
      year: "2024",
      duration: "90 min",
      rating: match.isLive ? "LIVE" : "Highlights",
      genre: "Sport",
      type: 'sport' as const,
      poster: `https://images.unsplash.com/photo-${[
        '1574629810360-7efbbe195018',
        '1508098682722-e99c43a406b2',
        '1431324155629-1a6deb1dec8d',
        '1461896836934- voices8-cba24',
        '1518091043644-c8ec83a4c7d1',
        '1579952363873-27d3bcd97d50'
      ][i % 6]}?auto=format&fit=crop&w=500&q=80`,
      bgImage: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1920&q=80",
      description: `${match.league}: ${match.team1} takes on ${match.team2} in an exciting match. ${match.isLive ? 'Watch the action live now!' : 'Watch the full highlights.'}`,
      trailerId: "kpGo2_d3oYE"
    }));
  }, []);

  // Hero movies – large animated carousel
  const heroMovies = useMemo(() => {
    const heroSources: ContentItem[] = [
      {
        id: 'hero-1', title: "Inkotanyi Rising", year: "2024", duration: "2h 18m",
        rating: "PG-13", genre: "Epic Drama", type: 'movie',
        description: "A sweeping epic that chronicles the untold story of resilience, courage, and the indomitable human spirit rising against all odds.",
        poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80",
        bgImage: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1920&q=80",
        trailerId: "kpGo2_d3oYE"
      },
      {
        id: 'hero-2', title: "Midnight Shadows", year: "2024", duration: "1h 55m",
        rating: "R", genre: "Thriller", type: 'movie',
        description: "When darkness falls over the city, a detective must race against time to uncover a conspiracy that reaches the highest levels of power.",
        poster: "https://images.unsplash.com/photo-1478720568477-152d9b164e63?auto=format&fit=crop&w=500&q=80",
        bgImage: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&w=1920&q=80",
        trailerId: "dQw4w9WgXcQ"
      },
      {
        id: 'hero-3', title: "Kigali Nights", year: "2024", duration: "2h 05m",
        rating: "16+", genre: "Romance", type: 'movie',
        description: "Two souls from different worlds find each other in the vibrant nightlife of Kigali, but their love faces impossible challenges.",
        poster: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=500&q=80",
        bgImage: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1920&q=80",
        trailerId: "vU8dCYocuyI"
      },
      {
        id: 'hero-4', title: "The Last Frontier", year: "2025", duration: "2h 32m",
        rating: "PG-13", genre: "Sci-Fi Action", type: 'movie',
        description: "In a distant future where Earth's resources are depleted, humanity's last hope lies beyond the stars in an uncharted galaxy.",
        poster: "https://images.unsplash.com/photo-1620560731460-70f90e326da4?auto=format&fit=crop&w=500&q=80",
        bgImage: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1920&q=80",
        trailerId: "K0eDlFX9GMc"
      },
      {
        id: 'hero-5', title: "Drums of Thunder", year: "2024", duration: "1h 48m",
        rating: "Music", genre: "Musical Drama", type: 'movie',
        description: "A young drummer from rural Rwanda dreams of performing on the world stage. His rhythm will shake the foundations of tradition.",
        poster: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=500&q=80",
        bgImage: "https://images.unsplash.com/photo-1514525253440-b393452e3383?auto=format&fit=crop&w=1920&q=80",
        trailerId: "fB63ztKnGvo"
      },
    ];
    return heroSources;
  }, []);

  const currentHeroMovie = heroMovies[heroIndex];

  // Hero carousel auto-advance
  const advanceHero = useCallback((direction: 'next' | 'prev' = 'next') => {
    setHeroTransitioning(true);
    setHeroProgress(0);
    setTimeout(() => {
      setHeroIndex(prev => {
        if (direction === 'next') return (prev + 1) % heroMovies.length;
        return prev === 0 ? heroMovies.length - 1 : prev - 1;
      });
      setTimeout(() => setHeroTransitioning(false), 50);
    }, 500);
  }, [heroMovies.length]);

  // Auto-play + progress timer
  useEffect(() => {
    if (heroPaused) {
      if (heroTimerRef.current) clearInterval(heroTimerRef.current);
      if (heroProgressRef.current) clearInterval(heroProgressRef.current);
      return;
    }

    const progressStep = 50;
    heroProgressRef.current = window.setInterval(() => {
      setHeroProgress(prev => {
        const next = prev + (progressStep / HERO_INTERVAL) * 100;
        return next >= 100 ? 100 : next;
      });
    }, progressStep);

    heroTimerRef.current = window.setInterval(() => {
      advanceHero('next');
    }, HERO_INTERVAL);

    return () => {
      if (heroTimerRef.current) clearInterval(heroTimerRef.current);
      if (heroProgressRef.current) clearInterval(heroProgressRef.current);
    };
  }, [heroPaused, heroIndex, advanceHero]);

  // Go to specific slide
  const goToSlide = (index: number) => {
    if (index === heroIndex) return;
    setHeroTransitioning(true);
    setHeroProgress(0);
    if (heroTimerRef.current) clearInterval(heroTimerRef.current);
    if (heroProgressRef.current) clearInterval(heroProgressRef.current);
    setTimeout(() => {
      setHeroIndex(index);
      setTimeout(() => setHeroTransitioning(false), 50);
    }, 400);
  };

  const currentTabMovies = useMemo((): ContentItem[] => {
    switch (activeTab) {
      case 'Music':
        return musicContent;
      case 'Sport News':
        return sportNewsContent;
      case 'Comedy':
        const comedyIds = ["s02q5_wke5g", "CW_t_x3qIKE", "2Vv-BfVoq4g", "iE-05_k6i0k", "5klV94p7kCg", "dzsR86j1LQA"];
        return Array.from({ length: 12 }).map((_, i) => ({
          id: `comedy-${i}`,
          title: ["Funny Business", "School Pranks", "Crazy Family", "The Stand Up", "Holiday Mishap", "Office Humor"][i % 6] + (i > 5 ? " 2" : ""),
          year: "2023", duration: "1h 30m", rating: "PG-13", genre: "Comedy", type: 'movie' as const,
          poster: `https://images.unsplash.com/photo-${['1513151241215-2e6705f34614', '1524860769472-246b6afea403', '1535591732209-4b2a4730103f', '1485546401409-d319477e9e4d'][i % 4]}?auto=format&fit=crop&w=500&q=80`,
          bgImage: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1920&q=80",
          description: "Get ready to laugh out loud with the funniest movies.",
          trailerId: comedyIds[i % comedyIds.length]
        }));
      case 'Film Zinyarwanda':
        const rwandaIds = ["vU8dCYocuyI", "7pxEuT3_rQA", "eMp9Wf8E1bE", "q2j35eXkM3Y", "P3mB92iW-Go", "z_4yO8-c6Ms"];
        return Array.from({ length: 12 }).map((_, i) => ({
          id: `rw-${i}`,
          title: ["Imisozi 1000", "Intore", "Kigali Love", "Amarira y'Urukundo", "The Neighbor", "Mugisha's Choice"][i % 6],
          year: "2024", duration: "2h 05m", rating: "16+", genre: "Local Drama", type: 'movie' as const,
          poster: `https://images.unsplash.com/photo-${['1626814026160-2237a95fc5a0', '1440404653325-ab127d49abc1', '1536440136628-849c177e76a1', '1505672678591-685e9c05aa15'][i % 4]}?auto=format&fit=crop&w=500&q=80`,
          bgImage: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&w=1920&q=80",
          description: "The best stories from the heart of Rwanda.",
          trailerId: rwandaIds[i % rwandaIds.length]
        }));
      case 'Indian Movies':
        const bollywoodIds = ["K0eDlFX9GMc", "8qn_Fvx8q_k", "YoHD9XEInc0", "Yj0l7i56tba", "7yBnl32-8sc", "vU5T8c21ZkI"];
        return Array.from({ length: 12 }).map((_, i) => ({
          id: `ind-${i}`,
          title: ["Mumbai Dreams", "Chennai Express", "Delhi Sultan", "The Cricketer", "Royal Palace", "Spicy Love Story"][i % 6],
          year: "2023", duration: "2h 45m", rating: "PG-13", genre: "Bollywood", type: 'movie' as const,
          poster: `https://images.unsplash.com/photo-${['1620560731460-70f90e326da4', '1587132953248-261ef9006903', '1623943362142-b0606b02a246', '1478720568477-152d9b164e63'][i % 4]}?auto=format&fit=crop&w=500&q=80`,
          bgImage: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1920&q=80",
          description: "Experience the magic of Bollywood.",
          trailerId: bollywoodIds[i % bollywoodIds.length]
        }));
      case 'Drama':
      case 'Action Movie':
        return baseExtendedMovies.slice(5, 17).map((m, i) => ({
          ...m, id: `${activeTab}-${i}`, genre: activeTab, title: `${activeTab} Hit: ${m.title}`, trailerId: "dQw4w9WgXcQ"
        }));
      case 'Izakunze':
        return baseExtendedMovies.slice(0, 10).map((m) => ({ ...m, trailerId: "kpGo2_d3oYE" }));
      case 'Imbirimbo ziri':
        const musicIds = ["fB63ztKnGvo", "iq7a39pci_M", "VypP9d1sD6c", "hLqYb83Z1j8", "17vC8qZILJE", "UNZqm3dxdO8"];
        return Array.from({ length: 12 }).map((_, i) => ({
          id: `imb-${i}`,
          title: ["Kigali Vibes", "Afro Beat Mix", "Rwandan Soul", "Gospel Hits", "Summer Jam", "Urban Rhythm"][i % 6],
          year: "2024", duration: "4m 30s", rating: "Music", genre: "Music Video", type: 'movie' as const,
          poster: `https://images.unsplash.com/photo-${['1511671782779-c97d3d27a1d4', '1493225255756-d9584f8606e9', '1470225620780-dba8ba36b745'][i % 3]}?auto=format&fit=crop&w=500&q=80`,
          bgImage: "https://images.unsplash.com/photo-1514525253440-b393452e3383?auto=format&fit=crop&w=1920&q=80",
          description: "The hottest tracks trending right now.",
          trailerId: musicIds[i % musicIds.length]
        }));
      case 'Hit':
        const hitIds = ["OPf0YbXqDm0", "JGwWNGJdvx8", "YQHsXMglC9A", "RgKAFK5djSk", "09R8_2nJtjg"];
        return baseExtendedMovies.slice(0, 15).map((m, i) => ({
          ...m, id: `hit-${i}`, title: `Global Hit #${i + 1}`, genre: "Top 100", rating: "No. 1", trailerId: hitIds[i % hitIds.length]
        }));
      case 'Home':
      default:
        return baseExtendedMovies;
    }
  }, [activeTab, baseExtendedMovies, musicContent, sportNewsContent]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const startAutoScroll = () => {
      if (scrollContainerRef.current) {
        if (autoScrollRef.current) clearInterval(autoScrollRef.current);
        autoScrollRef.current = window.setInterval(() => {
          if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            if (scrollLeft + clientWidth >= scrollWidth - 1) {
              scrollContainerRef.current.scrollTo({ left: 0, behavior: 'auto' });
            } else {
              scrollContainerRef.current.scrollBy({ left: 1, behavior: 'auto' });
            }
          }
        }, 20);
      }
    };
    startAutoScroll();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('mouseenter', () => { if (autoScrollRef.current) clearInterval(autoScrollRef.current); });
      container.addEventListener('mouseleave', startAutoScroll);
    }
    return () => {
      if (autoScrollRef.current) clearInterval(autoScrollRef.current);
    };
  }, [activeTab]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1 });
    setTimeout(() => {
      document.querySelectorAll('.animate-on-scroll').forEach((el) => observer.observe(el));
    }, 100);
    return () => observer.disconnect();
  }, [currentTabMovies]);

  useEffect(() => {
    const handleClosePopup = () => {
      if (showActionPopup) {
        setPopupAnimating(false);
        setTimeout(() => setShowActionPopup(false), 200);
      }
    };
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClosePopup(); };
    window.addEventListener('scroll', handleClosePopup);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('scroll', handleClosePopup);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [showActionPopup]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: direction === 'left' ? -300 : 300, behavior: 'smooth' });
    }
  };

  const handleMovieSelect = (movie: ContentItem) => {
    if (selectedMovie.id === movie.id) return;
    setIsAnimating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      setSelectedMovie({
        ...movie,
        description: movie.description || "An incredible cinematic experience.",
        bgImage: movie.bgImage || featuredMovie.bgImage,
        trailerId: movie.trailerId || "kpGo2_d3oYE"
      });
      setIsAnimating(false);
    }, 500);
  };

  const handleCardClick = (movie: ContentItem, event: React.MouseEvent) => {
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const popupWidth = 340; const popupHeight = 480;
    let x = Math.max(16, Math.min(rect.left + rect.width / 2 - popupWidth / 2, window.innerWidth - popupWidth - 16));
    let y = Math.max(16, Math.min(rect.top + rect.height / 2 - popupHeight / 2, window.innerHeight - popupHeight - 16));
    
    setPopupPosition({ x, y });
    setActionMovie({
      ...movie,
      description: movie.description || "A cinematic experience you don't want to miss.",
      bgImage: movie.bgImage || featuredMovie.bgImage,
      trailerId: movie.trailerId || "kpGo2_d3oYE"
    });
    setShowActionPopup(true);
    setTimeout(() => setPopupAnimating(true), 10);
  };

  const handleWatchFromPopup = () => {
    if (actionMovie) setSelectedMovie({ ...actionMovie, bgImage: actionMovie.bgImage || featuredMovie.bgImage });
    setPopupAnimating(false);
    setTimeout(() => { setShowActionPopup(false); setIsModalOpen(true); }, 250);
  };

  const handleDownloadFromPopup = () => {
    if (actionMovie) window.open(`https://www.youtube.com/watch?v=${actionMovie.trailerId}`, '_blank');
    setPopupAnimating(false);
    setTimeout(() => setShowActionPopup(false), 250);
  };

  const closeActionPopup = () => {
    setPopupAnimating(false);
    setTimeout(() => { setShowActionPopup(false); setActionMovie(null); }, 250);
  };

  const defaultPoster = "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80";

  // Get icon for category
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Music': return <Music size={14} />;
      case 'Sport News': return <Trophy size={14} />;
      case 'Imbirimbo ziri': return <Headphones size={14} />;
      default: return null;
    }
  };

  // Section title based on tab
  const getSectionTitle = () => {
    switch (activeTab) {
      case 'Music': return 'Trending Tracks';
      case 'Sport News': return 'Live & Recent Matches';
      case 'Home': return 'Top Picks For You';
      default: return `Top in ${activeTab}`;
    }
  };

  const getGridTitle = () => {
    switch (activeTab) {
      case 'Music': return 'All Music';
      case 'Sport News': return 'All Matches';
      case 'Home': return 'New Releases';
      default: return `All ${activeTab}`;
    }
  };

  return (
    <div className="app-container">

      <style>{`
        :root {
          --bg-color: #050505;
          --bg-secondary: #0a0a0f;
          --primary: #22d3ee;
          --primary-dark: #0891b2;
          --accent: #f43f5e;
          --accent-green: #10b981;
          --accent-orange: #f97316;
          --accent-purple: #a855f7;
          --glass-border: rgba(255, 255, 255, 0.08);
          --text-main: #ffffff;
          --text-muted: #9ca3af;
        }

        body { margin: 0; background-color: var(--bg-color); color: var(--text-main); font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; overflow-x: hidden; }
        .app-container { min-height: 100vh; position: relative; background-color: var(--bg-color); }

        /* General Utilities */
        button { user-select: none; -webkit-tap-highlight-color: transparent; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        /* Animations */
        @keyframes shimmer { 0% { transform: translateX(-150%) skewX(-15deg); } 100% { transform: translateX(200%) skewX(-15deg); } }
        @keyframes equalize { 0% { height: 3px; } 50% { height: 12px; } 100% { height: 3px; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin-ring { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes pulse-live { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes glow-pulse { 0%, 100% { box-shadow: 0 0 8px rgba(239, 68, 68, 0.5); } 50% { box-shadow: 0 0 20px rgba(239, 68, 68, 0.8); } }

        .animate-fade-in { animation: fadeIn 0.8s ease-out forwards; }
        .animate-on-scroll { opacity: 0; transform: translateY(30px); transition: all 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
        .animate-on-scroll.visible { opacity: 1; transform: translateY(0); }
        .eq-bar { width: 3px; background: var(--primary); border-radius: 2px; animation: equalize 1s infinite ease-in-out; }
        .spinner-wrapper { position: relative; display: flex; align-items: center; justify-content: center; }
        .spinner-wrapper::before { content: ''; position: absolute; inset: -4px; border-radius: 50%; border: 2px solid transparent; border-top-color: var(--primary); border-right-color: rgba(34,211,238,0.3); animation: spin-ring 1.5s linear infinite; }

        /* Navbar */
        .navbar { 
          position: fixed; top: 0; left: 0; right: 0; 
          padding: 1rem 2rem; z-index: 100; 
          transition: all 0.4s ease; 
          background: linear-gradient(to bottom, rgba(5,5,5,0.9), transparent);
          display: flex; align-items: center; justify-content: space-between;
        }
        .navbar.scrolled { 
          padding: 0.6rem 2rem; 
          background: rgba(5,5,5,0.95); 
          backdrop-filter: blur(20px); 
          border-bottom: 1px solid var(--glass-border); 
          box-shadow: 0 4px 30px rgba(0,0,0,0.5); 
        }
        
        .nav-container {
          display: flex; gap: 4px;
          background: rgba(255,255,255,0.03);
          padding: 5px;
          border-radius: 30px;
          border: 1px solid var(--glass-border);
          overflow-x: auto;
          max-width: 70vw;
        }
        
        .nav-btn { 
          background: transparent; border: none; 
          color: rgba(255,255,255,0.55); font-weight: 500; 
          padding: 8px 16px; border-radius: 22px; 
          transition: all 0.25s ease; cursor: pointer;
          white-space: nowrap; font-size: 0.875rem;
          display: flex; align-items: center; gap: 6px;
        }
        .nav-btn.active { 
          color: white; 
          background: rgba(34, 211, 238, 0.15); 
          font-weight: 600;
          box-shadow: 0 0 20px rgba(34, 211, 238, 0.1);
        }
        .nav-btn:hover { color: white; background: rgba(255,255,255,0.08); }
        
        .nav-btn.music-tab.active { background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(236, 72, 153, 0.2)); }
        .nav-btn.sport-tab.active { background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(34, 211, 238, 0.2)); }

        /* Buttons */
        .btn-primary { 
          position: relative; overflow: hidden; 
          background: linear-gradient(135deg, var(--primary), #3b82f6); 
          color: black; padding: 0.85rem 2rem; border-radius: 12px; 
          font-weight: 800; font-size: 1rem; border: none; cursor: pointer; 
          display: flex; align-items: center; gap: 10px; 
          box-shadow: 0 4px 15px rgba(34, 211, 238, 0.3);
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .btn-primary::after { content:''; position: absolute; top:0; left:0; width:50%; height:100%; background: linear-gradient(to right, transparent, rgba(255,255,255,0.6), transparent); transform: translateX(-150%) skewX(-15deg); }
        .btn-primary:hover { transform: scale(1.05) translateY(-2px); box-shadow: 0 10px 25px rgba(34, 211, 238, 0.5); }
        .btn-primary:hover::after { animation: shimmer 0.6s ease-in-out; }

        .btn-secondary { background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); color: white; padding: 0.85rem 2rem; border-radius: 12px; font-weight: 700; border: 1px solid rgba(255,255,255,0.2); cursor: pointer; display: flex; align-items: center; gap: 10px; transition: all 0.2s; }
        .btn-secondary:hover { background: rgba(255,255,255,0.2); transform: scale(1.02); border-color: white; }

        /* Movie Cards */
        .movie-card { flex: 0 0 auto; width: 200px; cursor: pointer; position: relative; perspective: 1000px; }
        .card-inner { position: relative; border-radius: 14px; overflow: hidden; transition: all 0.4s cubic-bezier(0.25,0.8,0.25,1); border: 1px solid rgba(255,255,255,0.08); aspect-ratio: 2/3; box-shadow: 0 4px 10px rgba(0,0,0,0.5); background: var(--bg-secondary); }
        .card-inner img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
        .card-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 50%, transparent 100%); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 1rem; opacity: 0; transition: opacity 0.3s ease; }
        .play-icon-circle { width: 52px; height: 52px; background: rgba(255,255,255,0.95); border-radius: 50%; display: flex; align-items: center; justify-content: center; transform: scale(0); transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1); box-shadow: 0 8px 25px rgba(0,0,0,0.4); margin-bottom: 12px; }
        
        .movie-card:hover .card-inner { transform: translateY(-12px) scale(1.02); box-shadow: 0 25px 50px rgba(0,0,0,0.6); border-color: var(--primary); }
        .movie-card:hover img { transform: scale(1.1); }
        .movie-card:hover .card-overlay { opacity: 1; }
        .movie-card:hover .play-icon-circle { transform: scale(1); }

        /* Music Card Specific */
        .music-card .card-inner { aspect-ratio: 1/1; border-radius: 16px; }
        .music-card .card-overlay { 
          background: linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 50%, transparent 100%);
        }
        .music-card:hover .card-inner { border-color: var(--accent-purple); }
        
        .music-info { position: absolute; bottom: 0; left: 0; right: 0; padding: 1rem; background: linear-gradient(to top, rgba(0,0,0,0.9), transparent); }
        .music-plays { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--accent-purple); }

        /* Sport Card Specific */
        .sport-card .card-inner { aspect-ratio: 16/10; border-radius: 14px; }
        .sport-card:hover .card-inner { border-color: var(--accent-green); }
        
        .live-badge { 
          position: absolute; top: 12px; left: 12px; 
          background: #ef4444; color: white; 
          padding: 4px 10px; border-radius: 6px; 
          font-size: 10px; font-weight: 800; 
          text-transform: uppercase;
          display: flex; align-items: center; gap: 5px;
          animation: glow-pulse 2s infinite;
        }
        .live-badge::before {
          content: '';
          width: 6px; height: 6px;
          background: white;
          border-radius: 50%;
          animation: pulse-live 1s infinite;
        }
        
        .score-overlay {
          position: absolute; inset: 0;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(4px);
        }
        
        .score-teams { display: flex; align-items: center; gap: 20px; }
        .score-team { text-align: center; }
        .score-team-name { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
        .score-value { font-size: 32px; font-weight: 900; color: white; }
        .score-league { font-size: 11px; color: var(--text-muted); margin-top: 8px; text-transform: uppercase; letter-spacing: 1px; }

        .movies-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 2rem; padding-right: 2rem; }
        .music-grid { grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); }
        .sport-grid { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }

        /* Hero Carousel */
        @keyframes heroBgPan { 0% { transform: scale(1.05); } 100% { transform: scale(1.15); } }

        .hero-carousel {
          position: relative; width: 100%; max-width: 1400px; margin: 0 auto 3.5rem;
          border-radius: 24px; overflow: hidden; aspect-ratio: 21/9; min-height: 500px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 40px 100px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255,255,255,0.05);
        }

        .hero-carousel-bg { position: absolute; inset: 0; overflow: hidden; }
        .hero-carousel-bg-image { 
            position: absolute; inset: 0; width: 100%; height: 100%; 
            background-size: cover; background-position: center; 
            transition: opacity 0.6s ease;
        }
        .hero-carousel-bg-image.active-bg { opacity: 1; animation: heroBgPan 20s linear infinite alternate; }
        
        .hero-carousel-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, #050505 0%, rgba(5,5,5,0.8) 20%, rgba(5,5,5,0.2) 60%, rgba(5,5,5,0.4) 100%),
                      linear-gradient(to right, rgba(5,5,5,0.9) 0%, rgba(5,5,5,0.4) 40%, transparent 80%);
          z-index: 2;
        }

        .hero-carousel-content {
          position: absolute; bottom: 0; left: 0; right: 0; padding: 3rem 4rem; z-index: 10;
          display: flex; align-items: flex-end; justify-content: space-between; gap: 2rem;
        }
        
        .hero-carousel-title {
          font-size: clamp(2.5rem, 5vw, 4.5rem); font-weight: 900; line-height: 1; margin: 0 0 1.5rem 0;
          background: linear-gradient(to bottom right, #fff, #ccc); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 2px 10px rgba(0,0,0,0.5));
        }

        .hero-carousel-desc {
          font-size: clamp(1rem, 1.5vw, 1.1rem); color: #e2e8f0; max-width: 600px;
          line-height: 1.6; margin: 0 0 2rem 0; text-shadow: 0 1px 2px rgba(0,0,0,0.8);
          display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
        }

        .hero-badge {
            display: inline-flex; align-items: center; gap: 6px;
            padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 700;
            text-transform: uppercase; letter-spacing: 0.5px;
            backdrop-filter: blur(4px); margin-right: 10px; margin-bottom: 10px;
        }

        .hero-progress-container {
          position: absolute; bottom: 0; left: 0; right: 0; z-index: 20;
          display: flex; gap: 6px; padding: 0 4rem 1px;
        }
        .hero-progress-segment {
          flex: 1; height: 3px; background: rgba(255,255,255,0.15); border-radius: 2px;
          overflow: hidden; cursor: pointer; transition: height 0.2s ease;
        }
        .hero-progress-segment:hover { height: 6px; background: rgba(255,255,255,0.3); }
        .hero-progress-fill {
          height: 100%; background: var(--primary);
          box-shadow: 0 0 10px var(--primary);
          transition: width 0.05s linear;
        }
        
        .nav-arrow-btn {
            position: absolute; top: 50%; transform: translateY(-50%); z-index: 20;
            width: 50px; height: 50px; border-radius: 50%; background: rgba(0,0,0,0.3);
            border: 1px solid rgba(255,255,255,0.1); color: white; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
            opacity: 0; transition: all 0.3s; backdrop-filter: blur(4px);
        }
        .hero-carousel:hover .nav-arrow-btn { opacity: 1; }
        .nav-arrow-btn:hover { background: rgba(255,255,255,0.1); border-color: var(--primary); transform: translateY(-50%) scale(1.1); }

        /* Section Headers */
        .section-header {
          display: flex; align-items: center; gap: 12px;
          font-size: 1.5rem; font-weight: bold;
        }
        .section-icon {
          width: 5px; height: 28px;
          border-radius: 4px;
        }
        .section-icon-movies { background: var(--primary); box-shadow: 0 0 10px var(--primary); }
        .section-icon-music { background: linear-gradient(135deg, var(--accent-purple), #ec4899); box-shadow: 0 0 10px var(--accent-purple); }
        .section-icon-sport { background: linear-gradient(135deg, var(--accent-green), var(--primary)); box-shadow: 0 0 10px var(--accent-green); }

        /* Action Popup */
        @keyframes popupSlideIn { from { opacity: 0; transform: scale(0.9) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        
        .action-popup-backdrop { position: fixed; inset: 0; z-index: 500; background: rgba(0,0,0,0.6); backdrop-filter: blur(8px); }
        .action-popup-card { 
            position: fixed; z-index: 501; width: 360px; 
            background: rgba(12, 12, 18, 0.98); backdrop-filter: blur(24px);
            border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; 
            overflow: hidden; box-shadow: 0 30px 60px -12px rgba(0,0,0,0.9); 
        }
        .action-popup-card.entering { animation: popupSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        .action-popup-poster { height: 200px; position: relative; }
        .action-popup-poster img { width: 100%; height: 100%; object-fit: cover; }
        .action-popup-poster::after { content:''; position: absolute; inset: 0; background: linear-gradient(to top, rgba(12,12,18,1) 0%, rgba(12,12,18,0.6) 50%, transparent 100%); }
        .action-popup-close { position: absolute; top: 12px; right: 12px; width: 36px; height: 36px; border-radius: 50%; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); border: 1px solid rgba(255,255,255,0.1); color: white; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 10; transition: all 0.2s; }
        .action-popup-close:hover { background: rgba(255,255,255,0.1); transform: scale(1.1); }
        
        .action-popup-body { padding: 1.5rem; position: relative; margin-top: -50px; }
        .action-popup-title { font-size: 1.3rem; font-weight: 800; color: white; margin: 0 0 8px; }
        .action-popup-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; font-size: 12px; color: var(--text-muted); }
        .action-popup-meta .badge { background: rgba(255,255,255,0.08); padding: 4px 10px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1); }
        .action-popup-desc { font-size: 13px; color: var(--text-muted); line-height: 1.6; margin-bottom: 16px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
        
        .action-btn-watch { 
            width: 100%; padding: 14px; border-radius: 12px; border: none; font-weight: 700;
            background: linear-gradient(135deg, var(--primary), #3b82f6); color: black; 
            display: flex; align-items: center; justify-content: center; gap: 8px;
            cursor: pointer; transition: all 0.2s; margin-bottom: 10px;
            box-shadow: 0 4px 15px rgba(34, 211, 238, 0.2);
        }
        .action-btn-watch:hover { transform: scale(1.02); box-shadow: 0 6px 20px rgba(34, 211, 238, 0.3); }
        
        .action-btn-download {
            width: 100%; padding: 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.15);
            background: rgba(255,255,255,0.05); color: white; display: flex; align-items: center; justify-content: center; gap: 8px;
            cursor: pointer; transition: background 0.2s; font-weight: 600;
        }
        .action-btn-download:hover { background: rgba(255,255,255,0.1); }
        
        .action-popup-extra { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-top: 16px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08); }
        .action-popup-extra button { background: none; border: none; color: #666; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 10px; font-weight: 600; padding: 10px 0; border-radius: 10px; cursor: pointer; transition: all 0.2s; }
        .action-popup-extra button:hover { background: rgba(255,255,255,0.05); color: white; }

        /* Floating Footer */
        .floating-player {
            position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);
            background: rgba(8, 8, 12, 0.9); backdrop-filter: blur(24px);
            border: 1px solid rgba(255,255,255,0.08); padding: 0.75rem 0.75rem 0.75rem 2rem;
            border-radius: 50px; display: flex; align-items: center; gap: 3rem; z-index: 100;
            box-shadow: 0 15px 50px rgba(0,0,0,0.8);
        }

        /* Mobile Adjustments */
        @media (max-width: 1024px) {
            .nav-container { max-width: 55vw; }
        }
        
        @media (max-width: 768px) {
            .desktop-only { display: none !important; }
            .hero-carousel { border-radius: 0; min-height: 400px; aspect-ratio: 2/3; margin-top: -80px; }
            .hero-carousel-content { padding: 1.5rem; flex-direction: column; align-items: flex-start; }
            .hero-carousel-title { font-size: 2.5rem; }
            .hero-carousel-desc { font-size: 0.9rem; -webkit-line-clamp: 2; }
            .navbar { padding: 0.75rem 1rem; }
            .nav-container { max-width: 65vw; padding: 4px; }
            .nav-btn { padding: 6px 12px; font-size: 0.8rem; }
            .movies-grid { padding-right: 0; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
            .music-grid { grid-template-columns: repeat(2, 1fr); }
            .sport-grid { grid-template-columns: 1fr; }
            .movie-card { width: 100%; }
            .carousel-container { padding-right: 20px !important; }
            .hero-progress-container { padding: 0 1.5rem 1px; }
            .floating-player { width: 92%; justify-content: space-between; gap: 1rem; padding: 0.65rem 1rem; bottom: 1rem; }
            .action-popup-card { width: calc(100% - 32px); left: 16px !important; right: 16px; transform: none !important; }
        }
      `}</style>

      {/* BACKGROUND (Fixed) */}
      <div className="absolute inset-0 z-0" style={{ height: '100vh', position: 'fixed', pointerEvents: 'none' }}>
        <div style={{
          backgroundImage: `url(${currentHeroMovie.bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          width: '100%', height: '100%',
          transition: 'opacity 1s ease',
          opacity: heroTransitioning ? 0.15 : 0.2,
          filter: 'blur(80px) saturate(1.5)'
        }} />
        <div style={{ position: 'absolute', inset: 0, background: '#050505', opacity: 0.7 }} />
      </div>

      {/* HEADER */}
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="flex items-center gap-3" style={{ cursor: 'pointer', flexShrink: 0 }}>
          <div style={{ width: 42, height: 42, background: 'linear-gradient(135deg, #22d3ee, #3b82f6)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(34,211,238,0.3)' }}>
            <Film color="white" size={22} strokeWidth={2.5} />
          </div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.5px' }} className="desktop-only">Rwandamovies</h1>
        </div>
        
        <nav className="nav-container hide-scrollbar">
          {categories.map(tab => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)} 
              className={`nav-btn ${activeTab === tab ? 'active' : ''} ${tab === 'Music' ? 'music-tab' : ''} ${tab === 'Sport News' ? 'sport-tab' : ''}`}
            >
              {getCategoryIcon(tab)}
              {tab}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3" style={{ flexShrink: 0 }}>
          <div className="desktop-only relative">
            <input type="text" placeholder="Search..." style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '0.55rem 1rem 0.55rem 2.6rem', color: 'white', outline: 'none', width: '200px', fontSize: '0.85rem', transition: 'all 0.3s' }} />
            <Search size={15} style={{ position: 'absolute', left: 12, top: 11, color: 'rgba(255,255,255,0.4)' }} />
          </div>
          <button style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #333, #111)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <User size={18} color="white" />
          </button>
        </div>
      </header>

      {/* HERO CAROUSEL - Only show for movie tabs */}
      {activeTab !== 'Music' && activeTab !== 'Sport News' && (
        <section style={{ position: 'relative', zIndex: 10, paddingTop: '90px', paddingLeft: 'max(1.5rem, 4vw)', paddingRight: 'max(1.5rem, 4vw)', maxWidth: '100%', margin: '0 auto' }}>
          <div
            className="hero-carousel"
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
          >
            <div className="hero-carousel-bg">
              <div
                key={`hero-bg-${heroIndex}`}
                className="hero-carousel-bg-image active-bg"
                style={{ backgroundImage: `url(${currentHeroMovie.bgImage})`, opacity: heroTransitioning ? 0 : 1 }}
              />
            </div>

            <div className="hero-carousel-overlay" />

            <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 15, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Film size={12} />
              {heroIndex + 1} / {heroMovies.length}
            </div>

            <button className="nav-arrow-btn" style={{ left: 20 }} onClick={() => advanceHero('prev')}>
              <ChevronLeft size={24} />
            </button>
            <button className="nav-arrow-btn" style={{ right: 20 }} onClick={() => advanceHero('next')}>
              <ChevronRight size={24} />
            </button>

            <div className="hero-carousel-content" key={`hero-content-${heroIndex}`}>
              <div className="hero-carousel-info animate-fade-in">
                <div style={{ marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <span className="hero-badge" style={{ background: '#e11d48', color: 'white', border: 'none' }}>
                    <TrendingUp size={12} /> #{heroIndex + 1} Trending
                  </span>
                  <span className="hero-badge" style={{ background: 'rgba(255,255,255,0.1)', color: '#facc15', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <Star size={12} fill="currentColor" /> 9.{8 - heroIndex}
                  </span>
                  <span className="hero-badge" style={{ color: '#ccc', border: '1px solid rgba(255,255,255,0.2)' }}>
                    {currentHeroMovie.rating}
                  </span>
                  <span className="hero-badge" style={{ color: 'var(--primary)', background: 'rgba(34,211,238,0.1)' }}>
                    {currentHeroMovie.genre}
                  </span>
                </div>

                <h2 className="hero-carousel-title">{currentHeroMovie.title}</h2>
                <p className="hero-carousel-desc">{currentHeroMovie.description}</p>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <button className="btn-primary" onClick={() => {
                    setSelectedMovie({ ...currentHeroMovie, bgImage: currentHeroMovie.bgImage || featuredMovie.bgImage });
                    setIsModalOpen(true);
                  }}>
                    <Play fill="black" size={20} /> WATCH NOW
                  </button>
                  <button className="btn-secondary">
                    <Plus size={20} /> MY LIST
                  </button>
                </div>
              </div>
              
              <div className="desktop-only animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <div style={{ width: '150px', borderRadius: '14px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', transform: 'rotate(3deg)' }}>
                  <img src={currentHeroMovie.poster} alt="" style={{ width: '100%', display: 'block' }} />
                </div>
              </div>
            </div>

            <div className="hero-progress-container">
              {heroMovies.map((_, i) => (
                <div key={i} className="hero-progress-segment" onClick={() => goToSlide(i)}>
                  <div className="hero-progress-fill" style={{ width: i === heroIndex ? `${heroProgress}%` : i < heroIndex ? '100%' : '0%' }} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MUSIC HEADER - Only for Music tab */}
      {activeTab === 'Music' && (
        <section style={{ position: 'relative', zIndex: 10, paddingTop: '100px', paddingLeft: 'max(2rem, 5vw)', paddingRight: 'max(2rem, 5vw)', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ 
              width: 80, height: 80, borderRadius: '20px', 
              background: 'linear-gradient(135deg, var(--accent-purple), #ec4899)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 10px 40px rgba(168, 85, 247, 0.3)'
            }}>
              <Music size={36} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '4px' }}>Music</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Stream the best Rwandan & African music</p>
            </div>
          </div>
        </section>
      )}

      {/* SPORT NEWS HEADER - Only for Sport News tab */}
      {activeTab === 'Sport News' && (
        <section style={{ position: 'relative', zIndex: 10, paddingTop: '100px', paddingLeft: 'max(2rem, 5vw)', paddingRight: 'max(2rem, 5vw)', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ 
              width: 80, height: 80, borderRadius: '20px', 
              background: 'linear-gradient(135deg, var(--accent-green), var(--primary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 10px 40px rgba(16, 185, 129, 0.3)'
            }}>
              <Trophy size={36} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '4px' }}>Sport News</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Live scores, highlights & sports updates</p>
            </div>
          </div>
        </section>
      )}

      {/* TRENDING CAROUSEL / SECTION */}
      <section style={{ position: 'relative', zIndex: 20, marginTop: activeTab === 'Music' || activeTab === 'Sport News' ? '1rem' : '1rem', paddingLeft: 'max(2rem, 5vw)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 'max(2rem, 5vw)', marginBottom: '1.5rem', maxWidth: '1400px' }} className="carousel-container">
          <h3 className="section-header">
            <div className={`section-icon ${activeTab === 'Music' ? 'section-icon-music' : activeTab === 'Sport News' ? 'section-icon-sport' : 'section-icon-movies'}`}></div>
            {activeTab === 'Music' && <Headphones size={22} style={{ color: 'var(--accent-purple)' }} />}
            {activeTab === 'Sport News' && <Activity size={22} style={{ color: 'var(--accent-green)' }} />}
            {getSectionTitle()}
          </h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => scroll('left')} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '50%', padding: '10px', cursor: 'pointer', color: 'white' }}><ChevronLeft size={20} /></button>
            <button onClick={() => scroll('right')} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '50%', padding: '10px', cursor: 'pointer', color: 'white' }}><ChevronRight size={20} /></button>
          </div>
        </div>

        <div key={`carousel-${activeTab}`} ref={scrollContainerRef} className="hide-scrollbar" style={{ display: 'flex', overflowX: 'auto', gap: '1.5rem', paddingBottom: '2.5rem', paddingRight: '50px' }}>
          {currentTabMovies.map((item, idx) => (
            <div 
              key={`${item.id}-${idx}`} 
              className={`movie-card animate-on-scroll ${item.type === 'music' ? 'music-card' : ''} ${item.type === 'sport' ? 'sport-card' : ''}`} 
              onClick={(e) => handleCardClick(item, e)} 
              style={{ transitionDelay: `${(idx % 5) * 50}ms`, width: item.type === 'sport' ? '300px' : item.type === 'music' ? '180px' : '200px' }}
            >
              <div className="card-inner">
                <img src={item.poster || defaultPoster} alt={item.title} loading="lazy" />
                
                {/* Music specific overlay */}
                {item.type === 'music' && (
                  <div className="music-info">
                    <div className="music-plays">
                      <Radio size={12} />
                      {item.plays} plays
                    </div>
                  </div>
                )}
                
                {/* Sport specific overlay */}
                {item.type === 'sport' && (
                  <>
                    {item.isLive && <div className="live-badge">LIVE</div>}
                    <div className="score-overlay">
                      <div className="score-teams">
                        <div className="score-team">
                          <div className="score-team-name">{item.team1}</div>
                        </div>
                        <div className="score-value">{item.score}</div>
                        <div className="score-team">
                          <div className="score-team-name">{item.team2}</div>
                        </div>
                      </div>
                      <div className="score-league">{item.league}</div>
                      <div style={{ marginTop: '8px', fontSize: '12px', color: item.isLive ? '#ef4444' : 'var(--text-muted)', fontWeight: 600 }}>
                        {item.matchTime}
                      </div>
                    </div>
                  </>
                )}
                
                {/* Default movie overlay */}
                {item.type !== 'sport' && (
                  <div className="card-overlay">
                    <div className="play-icon-circle">
                      <Play fill="black" size={24} style={{ marginLeft: 3 }} />
                    </div>
                  </div>
                )}
              </div>
              
              <div style={{ marginTop: '12px', paddingLeft: '4px' }}>
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.title}
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {item.type === 'music' ? (
                    <>
                      <span style={{ color: 'var(--accent-purple)' }}>{item.artist}</span>
                      <span style={{ width: '3px', height: '3px', background: '#555', borderRadius: '50%' }}></span>
                      <span>{item.duration}</span>
                    </>
                  ) : item.type === 'sport' ? (
                    <>
                      <span style={{ color: 'var(--accent-green)' }}>{item.league}</span>
                    </>
                  ) : (
                    <>
                      <span>{item.year}</span>
                      <span style={{ width: '3px', height: '3px', background: '#555', borderRadius: '50%' }}></span>
                      <span style={{ color: 'white' }}>{item.genre || "Action"}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* GRID VIEW */}
      <section style={{ position: 'relative', zIndex: 20, marginTop: '2rem', paddingLeft: 'max(2rem, 5vw)', paddingBottom: '10rem', paddingRight: 'max(2rem, 5vw)', maxWidth: '1500px', margin: '2rem auto 0' }}>
        <h3 className="section-header" style={{ marginBottom: '1.5rem' }}>
          {activeTab === 'Music' ? <Music size={24} style={{ color: 'var(--accent-purple)' }} /> : 
           activeTab === 'Sport News' ? <Newspaper size={24} style={{ color: 'var(--accent-green)' }} /> :
           <Grid size={24} style={{ color: 'var(--primary)' }} />}
          {getGridTitle()}
        </h3>
        
        <div key={`grid-${activeTab}`} className={`movies-grid ${activeTab === 'Music' ? 'music-grid' : ''} ${activeTab === 'Sport News' ? 'sport-grid' : ''}`}>
          {currentTabMovies.map((item, idx) => (
            <div 
              key={item.id} 
              className={`movie-card animate-on-scroll ${item.type === 'music' ? 'music-card' : ''} ${item.type === 'sport' ? 'sport-card' : ''}`} 
              style={{ width: '100%', transitionDelay: `${(idx % 4) * 50}ms` }} 
              onClick={(e) => handleCardClick(item, e)}
            >
              <div className="card-inner">
                <img src={item.poster || defaultPoster} alt={item.title} loading="lazy" />
                
                {item.type === 'music' && (
                  <div className="music-info">
                    <div className="music-plays"><Radio size={12} />{item.plays} plays</div>
                  </div>
                )}
                
                {item.type === 'sport' && (
                  <>
                    {item.isLive && <div className="live-badge">LIVE</div>}
                    <div className="score-overlay">
                      <div className="score-teams">
                        <div className="score-team"><div className="score-team-name">{item.team1}</div></div>
                        <div className="score-value">{item.score}</div>
                        <div className="score-team"><div className="score-team-name">{item.team2}</div></div>
                      </div>
                      <div className="score-league">{item.league}</div>
                      <div style={{ marginTop: '8px', fontSize: '12px', color: item.isLive ? '#ef4444' : 'var(--text-muted)', fontWeight: 600 }}>{item.matchTime}</div>
                    </div>
                  </>
                )}
                
                {item.type !== 'sport' && (
                  <div className="card-overlay">
                    <div className="play-icon-circle"><Play fill="black" size={24} style={{ marginLeft: 3 }} /></div>
                  </div>
                )}
                
                {item.type !== 'sport' && item.type !== 'music' && (
                  <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', border: '1px solid rgba(255,255,255,0.1)' }}>HD</div>
                )}
              </div>
              
              <div style={{ marginTop: '10px' }}>
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</h4>
                {item.type === 'music' && (
                  <div style={{ fontSize: '12px', color: 'var(--accent-purple)', marginTop: '4px' }}>{item.artist}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FLOATING PLAYER */}
      <div className="floating-player">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '14px' }}>
              <div className="eq-bar" style={{ height: '6px', animationDelay: '0s' }}></div>
              <div className="eq-bar" style={{ height: '12px', animationDelay: '0.2s' }}></div>
              <div className="eq-bar" style={{ height: '8px', animationDelay: '0.4s' }}></div>
            </div>
            <span style={{ fontSize: '11px', color: 'var(--primary)', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '1px' }}>
              {activeTab === 'Music' ? 'Now Playing' : activeTab === 'Sport News' ? 'Live' : 'Featured'}
            </span>
          </div>
          <span style={{ fontSize: '14px', fontWeight: 'bold', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {activeTab === 'Music' ? musicContent[0].title : activeTab === 'Sport News' ? sportNewsContent.find(s => s.isLive)?.title || sportNewsContent[0].title : currentHeroMovie.title}
          </span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <button className="desktop-only" style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}><Heart size={20} /></button>
          <button className="desktop-only" style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}><Cast size={20} /></button>
          <div className="spinner-wrapper">
            <button onClick={() => { setSelectedMovie({ ...currentHeroMovie, bgImage: currentHeroMovie.bgImage }); setIsModalOpen(true); }} style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'white', color: 'black', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, boxShadow: '0 0 25px rgba(255,255,255,0.25)' }}>
              <Play fill="black" size={24} style={{ marginLeft: '4px' }} />
            </button>
          </div>
        </div>
      </div>

      {/* ACTION POPUP */}
      {showActionPopup && actionMovie && (
        <>
          <div className="action-popup-backdrop" onClick={closeActionPopup} />
          <div className={`action-popup-card ${popupAnimating ? 'entering' : ''}`} style={{ left: window.innerWidth <= 768 ? '16px' : `${popupPosition.x}px`, top: window.innerWidth <= 768 ? '50%' : `${popupPosition.y}px`, transform: window.innerWidth <= 768 ? 'translateY(-50%)' : 'none' }} onClick={(e) => e.stopPropagation()}>
            <div className="action-popup-poster">
              <img src={actionMovie.bgImage || actionMovie.poster || defaultPoster} alt={actionMovie.title} />
              <button className="action-popup-close" onClick={closeActionPopup}><X size={18} /></button>
              
              {actionMovie.type === 'music' && (
                <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 5, display: 'flex', alignItems: 'center', gap: 6, background: 'linear-gradient(135deg, var(--accent-purple), #ec4899)', padding: '5px 12px', borderRadius: '8px' }}>
                  <Music size={12} color="white" />
                  <span style={{ fontSize: '11px', fontWeight: 700, color: 'white' }}>MUSIC</span>
                </div>
              )}
              
              {actionMovie.type === 'sport' && actionMovie.isLive && (
                <div className="live-badge" style={{ top: 12, left: 12 }}>LIVE</div>
              )}
            </div>
            
            <div className="action-popup-body">
              <h3 className="action-popup-title">{actionMovie.title}</h3>
              
              <div className="action-popup-meta">
                {actionMovie.type === 'music' ? (
                  <>
                    <span className="badge" style={{ color: 'var(--accent-purple)' }}>{actionMovie.artist}</span>
                    <span className="badge">{actionMovie.album}</span>
                    <span className="badge">{actionMovie.duration}</span>
                  </>
                ) : actionMovie.type === 'sport' ? (
                  <>
                    <span className="badge" style={{ color: 'var(--accent-green)' }}>{actionMovie.league}</span>
                    <span className="badge">{actionMovie.matchTime}</span>
                  </>
                ) : (
                  <>
                    <span className="badge">{actionMovie.rating}</span>
                    <span className="badge">{actionMovie.year}</span>
                    <span className="badge">{actionMovie.duration}</span>
                    <span className="badge" style={{ color: 'var(--primary)' }}>{actionMovie.genre}</span>
                  </>
                )}
              </div>
              
              <p className="action-popup-desc">{actionMovie.description}</p>
              
              <div className="action-popup-buttons">
                <button className="action-btn-watch" onClick={handleWatchFromPopup}>
                  <Play size={20} fill="black" /> 
                  {actionMovie.type === 'music' ? 'Play Now' : actionMovie.type === 'sport' ? 'Watch Match' : 'Watch Now'}
                </button>
                <button className="action-btn-download" onClick={handleDownloadFromPopup}>
                  <Download size={18} /> 
                  {actionMovie.type === 'music' ? 'Download Track' : 'Download'}
                </button>
              </div>
              
              <div className="action-popup-extra">
                <button onClick={() => { handleMovieSelect(actionMovie); closeActionPopup(); }}><MonitorPlay size={18} /><span>Preview</span></button>
                <button><Plus size={18} /><span>My List</span></button>
                <button><Heart size={18} /><span>Like</span></button>
                <button><Share2 size={18} /><span>Share</span></button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* TRAILER MODAL */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backdropFilter: 'blur(10px)' }} onClick={() => setIsModalOpen(false)}>
          <div style={{ width: '100%', maxWidth: '1100px', aspectRatio: '16/9', background: 'black', borderRadius: '24px', overflow: 'hidden', position: 'relative', boxShadow: '0 0 100px rgba(34,211,238,0.15)', border: '1px solid #333' }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '24px', right: '24px', background: 'rgba(0,0,0,0.6)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: '48px', height: '48px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10, backdropFilter: 'blur(4px)' }}>
              <X size={24} />
            </button>
            <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${selectedMovie.trailerId}?autoplay=1&modestbranding=1&rel=0`} title="Player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;