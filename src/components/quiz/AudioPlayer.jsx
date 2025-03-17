import React, { useState, useRef, useEffect } from 'react';
import { BsPlayFill, BsPauseFill } from 'react-icons/bs';

export const CustomAudioPlayer = ({ src }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);

  // Format time to MM:SS
  const formatTime = (time) => {
    if (isNaN(time)) return '00:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Handle play/pause functionality
  const togglePlayPause = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(error => {
        console.error("Error playing audio:", error);
      });
    }
    setIsPlaying(!isPlaying);
  };

  // Update progress bar and current time
  const updateProgress = () => {
    const current = audioRef.current.currentTime;
    const totalDuration = audioRef.current.duration;
    setCurrentTime(current);
    setProgress((current / totalDuration) * 100);
    
    // Update the custom progress styling
    const progressBar = document.querySelector(".custom-range");
    if (progressBar) {
      progressBar.style.background = `linear-gradient(to right, #02B150 0%, #02B150 ${(current / totalDuration) * 100}%, #e9e9e9 ${(current / totalDuration) * 100}%, #e9e9e9 100%)`;
    }
  };

  // Handle manual changes in the progress bar
  const handleProgressChange = (e) => {
    const newTime = (e.target.value / 100) * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setProgress(e.target.value);
    
    // Update the custom progress styling after manual change
    const progressBar = e.target;
    progressBar.style.background = `linear-gradient(to right, #02B150 0%, #02B150 ${e.target.value}%, #e9e9e9 ${e.target.value}%, #e9e9e9 100%)`;
  };

  // Set duration when audio is loaded
  const handleLoadedMetadata = () => {
    setDuration(audioRef.current.duration);
  };

  // Handle audio end
  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(0);
    setCurrentTime(0);
    audioRef.current.currentTime = 0;
  };

  useEffect(() => {
    const audio = audioRef.current;
    
    // Add event listeners
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    
    // Clean up
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  return (
    <div style={styles.playerContainer}>
      <audio
        ref={audioRef}
        src={src}
      />
      <div style={styles.controls}>
        <button 
          onClick={togglePlayPause} 
          style={styles.playPauseButton}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <BsPauseFill size={24} /> : <BsPlayFill size={24} />}
        </button>
        
        <span style={styles.timeText}>{formatTime(currentTime)}</span>
        
        <div style={styles.progressBarContainer}>
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleProgressChange}
            style={styles.progressBar}
            className="custom-range"
          />
        </div>
        
        <span style={styles.timeText}>{formatTime(duration)}</span>
      </div>
      
      {/* Custom styling for the range input */}
      <style jsx global>{`
        .custom-range {
          -webkit-appearance: none;
          width: 100%;
          height: 6px;
          background: linear-gradient(to right, #02B150 0%, #02B150 ${progress}%, #e9e9e9 ${progress}%, #e9e9e9 100%);
          border-radius: 3px;
          outline: none;
          margin: 10px 0;
          position: relative;
        }
        
        .custom-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          background: #02B150;
          border-radius: 50%;
          cursor: pointer;
          margin-top: -5px; /* Center the thumb on the track */
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }
        
        .custom-range::-moz-range-thumb {
          width: 16px;
          height: 16px;
          background: #02B150;
          border-radius: 50%;
          cursor: pointer;
          border: none;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }
        
        .custom-range::-ms-thumb {
          width: 16px;
          height: 16px;
          background: #02B150;
          border-radius: 50%;
          cursor: pointer;
          margin-top: 0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }
        
        .custom-range::-webkit-slider-runnable-track {
          background: rgba(2, 177, 80, 0.3);
          height: 6px;
          border-radius: 3px;
        }
        
        .custom-range::-moz-range-track {
          background: rgba(2, 177, 80, 0.3);
          height: 6px;
          border-radius: 3px;
        }
        
        /* Fix Firefox specific issues */
        .custom-range::-moz-range-progress {
          background: #02B150;
          height: 6px;
          border-radius: 3px;
        }
      `}</style>
    </div>
  );
};

// Styles for the custom audio player
const styles = {
  playerContainer: {
    width: '100%',
    backgroundColor: 'white',
    padding: '5px',
    borderRadius: '50px',  // Increased from 8px to 16px for more pronounced rounding
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    border: '1px solid rgba(2, 177, 80, 0.2)',  // Added subtle border
    overflow: 'hidden',    // Ensures content doesn't overflow the rounded corners
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
  },
  playPauseButton: {
    backgroundColor: '#02B150',
    color: 'white',
    border: 'none',
    width: '40px',
    height: '40px',
    minWidth: '40px', // Prevent button from shrinking
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  progressBarContainer: {
    flex: 1,
    padding: '0 5px',
  },
  progressBar: {
    width: '100%',
    margin: '0',
  },
  timeText: {
    fontSize: '12px',
    color: '#02B150',
    fontWeight: 'bold',
    width: '40px',
    textAlign: 'center',
  },
};

export default CustomAudioPlayer;
