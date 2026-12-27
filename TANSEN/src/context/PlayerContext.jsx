import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { useApp } from './AppContext.jsx';

const PlayerContext = createContext(null);

/**
 * Coordinates a SINGLE active embedded player across the entire app so switching
 * tracks/providers destroys the previous iframe/API instance and never overlaps audio.
 */
export function PlayerProvider({ children }) {
  const { recordHistoryEvent } = useApp();

  const [activeTrack, setActiveTrack] = useState(null);
  const [activeReason, setActiveReason] = useState('');
  const [sessionId, setSessionId] = useState(0);
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);

  // Authentic provider-reported playback state (never simulated)
  const [playbackState, setPlaybackState] = useState('idle'); // idle | loading | ready | playing | paused | ended | error | external_only
  const [playbackError, setPlaybackError] = useState(null);

  // Ref keeps latest sessionId accessible to async YouTube/SoundCloud iframe callbacks
  const sessionIdRef = useRef(0);
  // Optional controller handle registered by YouTube / SoundCloud embeds ONLY
  const controllerRef = useRef(null);
  // Prevent logging duplicate 'played' events for the same continuous session
  const loggedPlaySessionRef = useRef(null);

  const registerController = useCallback((controller) => {
    controllerRef.current = controller;
  }, []);

  const unregisterController = useCallback((controller) => {
    if (!controller || controllerRef.current === controller) {
      controllerRef.current = null;
    }
  }, []);

  const playTrack = useCallback(
    (track, { reason = '', openModal = true } = {}) => {
      if (!track) return;
      controllerRef.current = null;
      const nextSession = Date.now();
      sessionIdRef.current = nextSession;
      setSessionId(nextSession);
      setActiveTrack(track);
      setActiveReason(reason || track.description || '');
      setPlaybackError(null);
      setPlaybackState(track.platform === 'spotify' ? 'external_only' : 'loading');
      if (openModal) {
        setIsPlayerModalOpen(true);
      }
      recordHistoryEvent(track, 'selected');
    },
    [recordHistoryEvent]
  );

  const stopPlayer = useCallback(() => {
    if (controllerRef.current?.stop) {
      try {
        controllerRef.current.stop();
      } catch {
        // Ignore teardown errors from third-party frames
      }
    }
    sessionIdRef.current = 0;
    controllerRef.current = null;
    setActiveTrack(null);
    setActiveReason('');
    setPlaybackState('idle');
    setPlaybackError(null);
    setIsPlayerModalOpen(false);
  }, []);

  const reportProviderState = useCallback(
    (track, targetSessionId, nextState, errorMessage = null) => {
      if (targetSessionId !== sessionIdRef.current) return;
      setPlaybackState(nextState);
      setPlaybackError(errorMessage);
      if (nextState === 'playing' && loggedPlaySessionRef.current !== targetSessionId) {
        loggedPlaySessionRef.current = targetSessionId;
        recordHistoryEvent(track, 'played');
      }
    },
    [recordHistoryEvent]
  );

  const invokePlay = useCallback(() => {
    if (controllerRef.current?.play) {
      try {
        controllerRef.current.play();
      } catch {
        // Native controls remain available
      }
    }
  }, []);

  const invokePause = useCallback(() => {
    if (controllerRef.current?.pause) {
      try {
        controllerRef.current.pause();
      } catch {
        // Native controls remain available
      }
    }
  }, []);

  const canControlActive =
    Boolean(activeTrack) &&
    activeTrack.platform !== 'spotify' &&
    ['ready', 'playing', 'paused', 'ended'].includes(playbackState);

  return (
    <PlayerContext.Provider
      value={{
        activeTrack,
        activeReason,
        sessionId,
        isPlayerModalOpen,
        setIsPlayerModalOpen,
        playbackState,
        playbackError,
        canControlActive,
        playTrack,
        stopPlayer,
        registerController,
        unregisterController,
        reportProviderState,
        invokePlay,
        invokePause,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
