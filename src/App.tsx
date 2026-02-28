import { useEffect, useState, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, ExternalLink } from 'lucide-react';

interface Track {
  id: string;
  title: string;
  duration: number;
  artwork?: {
    '150x150'?: string;
    '480x480'?: string;
    '1000x1000'?: string;
  };
  user: {
    name: string;
    handle: string;
  };
  stream?: {
    url?: string;
  };
  permalink: string;
}

interface Playlist {
  playlist_name: string;
  description: string;
  artwork?: {
    '1000x1000'?: string;
  };
  user: {
    name: string;
    handle: string;
  };
  tracks: Track[];
}

export default function App() {
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    fetch('https://api.audius.co/v1/playlists/l5Q60YO')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch playlist');
        return res.json();
      })
      .then(data => {
        if (data && data.data && data.data.length > 0) {
          setPlaylist(data.data[0]);
        } else {
          setError('Playlist not found');
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const handleTrackEnd = () => {
    if (playlist && currentTrackIndex < playlist.tracks.length - 1) {
      setCurrentTrackIndex(prev => prev + 1);
    } else {
      setIsPlaying(false);
      setProgress(0);
    }
  };

  const playTrack = (index: number) => {
    if (index === currentTrackIndex) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentTrackIndex(index);
      setIsPlaying(true);
    }
  };

  const nextTrack = () => {
    if (playlist && currentTrackIndex < playlist.tracks.length - 1) {
      setCurrentTrackIndex(prev => prev + 1);
      setIsPlaying(true);
    }
  };

  const prevTrack = () => {
    if (currentTrackIndex > 0) {
      setCurrentTrackIndex(prev => prev - 1);
      setIsPlaying(true);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-[#00FF00] font-display text-6xl animate-pulse uppercase tracking-tighter">
          Loading 140...
        </div>
      </div>
    );
  }

  if (error || !playlist) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-red-500 font-mono">Error: {error || 'Not found'}</div>
      </div>
    );
  }

  const currentTrack = playlist.tracks[currentTrackIndex];

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#00FF00] selection:text-black flex flex-col">
      {/* Marquee Header */}
      <div className="border-b border-white/20 overflow-hidden bg-[#00FF00] text-black py-2">
        <div className="marquee-track font-display text-4xl uppercase tracking-tighter whitespace-nowrap">
          <span className="mx-4">{playlist.playlist_name} BY {playlist.user.name}</span>
          <span className="mx-4">•</span>
          <span className="mx-4">140 LIVES HERE</span>
          <span className="mx-4">•</span>
          <span className="mx-4">{playlist.playlist_name} BY {playlist.user.name}</span>
          <span className="mx-4">•</span>
          <span className="mx-4">140 LIVES HERE</span>
          <span className="mx-4">•</span>
          <span className="mx-4">{playlist.playlist_name} BY {playlist.user.name}</span>
          <span className="mx-4">•</span>
          <span className="mx-4">140 LIVES HERE</span>
          <span className="mx-4">•</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Column - Player & Info */}
        <div className="w-full lg:w-1/3 border-r border-white/20 p-6 lg:p-12 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="aspect-square w-full max-w-md mx-auto bg-zinc-900 border border-white/20 relative group overflow-hidden mb-8">
              {currentTrack?.artwork?.['1000x1000'] || playlist.artwork?.['1000x1000'] ? (
                <img 
                  src={currentTrack?.artwork?.['1000x1000'] || playlist.artwork?.['1000x1000']} 
                  alt="Cover Art" 
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-display text-8xl text-zinc-800">
                  140
                </div>
              )}
              
              {/* Brutalist overlay */}
              <div className="absolute top-4 left-4 bg-[#00FF00] text-black font-mono text-xs px-2 py-1 font-bold uppercase">
                NOW PLAYING
              </div>
            </div>

            <div className="mb-8">
              <h1 className="font-display text-5xl lg:text-7xl uppercase leading-none tracking-tighter mb-2 break-words">
                {currentTrack?.title || 'NO TRACK'}
              </h1>
              <p className="font-mono text-zinc-400 text-sm uppercase tracking-widest">
                {currentTrack?.user.name || 'UNKNOWN ARTIST'}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-auto">
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="h-1 w-full bg-zinc-800 relative cursor-pointer group">
                <div 
                  className="absolute top-0 left-0 h-full bg-[#00FF00] group-hover:bg-white transition-colors"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 font-mono text-xs text-zinc-500">
                <span>{audioRef.current ? formatTime(audioRef.current.currentTime) : '0:00'}</span>
                <span>{currentTrack ? formatTime(currentTrack.duration) : '0:00'}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={prevTrack}
                  disabled={currentTrackIndex === 0}
                  className="p-3 border border-white/20 hover:bg-white hover:text-black transition-colors disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-white"
                >
                  <SkipBack size={20} />
                </button>
                <button 
                  onClick={() => playTrack(currentTrackIndex)}
                  className="p-4 bg-[#00FF00] text-black hover:bg-white transition-colors"
                >
                  {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                </button>
                <button 
                  onClick={nextTrack}
                  disabled={currentTrackIndex === playlist.tracks.length - 1}
                  className="p-3 border border-white/20 hover:bg-white hover:text-black transition-colors disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-white"
                >
                  <SkipForward size={20} />
                </button>
              </div>
              
              <a 
                href={`https://audius.co${currentTrack?.permalink}`}
                target="_blank"
                rel="noreferrer"
                className="p-3 border border-white/20 hover:bg-[#00FF00] hover:text-black hover:border-[#00FF00] transition-colors flex items-center gap-2 font-mono text-xs uppercase"
              >
                <span>Audius</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>

        {/* Right Column - Tracklist */}
        <div className="w-full lg:w-2/3 overflow-y-auto bg-zinc-950">
          <div className="p-6 lg:p-12">
            <div className="flex items-end justify-between mb-12 border-b border-white/20 pb-6">
              <div>
                <h2 className="font-display text-4xl uppercase tracking-tighter">Tracklist</h2>
                <p className="font-mono text-zinc-500 text-xs mt-2 uppercase">{playlist.tracks.length} TRACKS • 140 BPM</p>
              </div>
              <div className="font-mono text-xs text-zinc-500 uppercase text-right max-w-xs hidden md:block whitespace-pre-wrap">
                {playlist.description}
              </div>
            </div>

            <div className="flex flex-col">
              {playlist.tracks.map((track, index) => {
                const isActive = index === currentTrackIndex;
                return (
                  <button
                    key={track.id}
                    onClick={() => playTrack(index)}
                    className={`group flex items-center gap-4 p-4 border-b border-white/10 transition-all text-left
                      ${isActive ? 'bg-white text-black' : 'hover:bg-zinc-900'}`}
                  >
                    <div className={`font-mono text-sm w-8 ${isActive ? 'text-black font-bold' : 'text-zinc-600 group-hover:text-[#00FF00]'}`}>
                      {(index + 1).toString().padStart(2, '0')}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-sans font-bold truncate ${isActive ? 'text-black' : 'text-white'}`}>
                        {track.title}
                      </h3>
                      <p className={`font-mono text-xs truncate mt-1 ${isActive ? 'text-zinc-600' : 'text-zinc-500'}`}>
                        {track.user.name}
                      </p>
                    </div>

                    <div className={`font-mono text-xs ${isActive ? 'text-black' : 'text-zinc-600'}`}>
                      {formatTime(track.duration)}
                    </div>

                    <div className={`w-10 h-10 flex items-center justify-center border transition-colors
                      ${isActive ? 'border-black bg-black text-white' : 'border-white/20 group-hover:border-[#00FF00] group-hover:text-[#00FF00]'}`}>
                      {isActive && isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-1" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Hidden Audio Element */}
      {currentTrack?.stream?.url && (
        <audio
          ref={audioRef}
          src={currentTrack.stream.url}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleTrackEnd}
        />
      )}
    </div>
  );
}
