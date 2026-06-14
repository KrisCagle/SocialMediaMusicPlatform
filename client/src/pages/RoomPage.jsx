import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useRoom } from '../hooks/useRoom';
import { useAvatarAnimation } from '../hooks/useAvatarAnimation';
import { SOCKET_EVENTS } from '../../../shared/constants.js';
import IsoRoom from '../components/room/IsoRoom.jsx';
import RoomBuilder from '../components/room/RoomBuilder.jsx';
import styles from './RoomPage.module.css';

const DANCE_MOVES = [
  { id: 'idle',    label: '😴 Idle' },
  { id: 'bounce',  label: '🎵 Bounce' },
  { id: 'sway',    label: '〰️ Sway' },
  { id: 'jump',    label: '🦘 Jump' },
  { id: 'headbob', label: '🎶 Head Nod' },
  { id: 'arms-up', label: '🙌 Arms Up' },
];

const REACTIONS = ['🔥', '❤️', '🎵', '👏', '💀', '⚡'];

export default function RoomPage() {
  const { id: roomId } = useParams();
  const { user } = useAuth();
  const { loadTrack, play, pause, seek, isPlaying, currentTime, duration, analyserRef } = usePlayer();
  const socket = getSocket();

  const [room, setRoom] = useState(null);
  const [myTracks, setMyTracks] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatOpen, setChatOpen] = useState(true);
  const [queueOpen, setQueueOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [furniture, setFurniture] = useState([]);
  const [savingLayout, setSavingLayout] = useState(false);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState(null);
  const [chosenDance, setChosenDance] = useState('idle');
  const [memberAnimations, setMemberAnimations] = useState({});
  const [myX, setMyX] = useState(50);
  const [myY, setMyY] = useState(75);
  const chatEndRef = useRef(null);

  const { members, queue, chat, bubbles, reactions, playbackState, sendChat, updateQueue, sendMove, sendReaction } =
    useRoom(socket, roomId, myTracks, user?.id);

  const myAnimation = useAvatarAnimation(analyserRef, chosenDance);
  const isHost = room?.host_user_id === user?.id;

  useEffect(() => {
    api.get(`/rooms/${roomId}`).then(r => setRoom(r.data)).catch(() => {});
    api.get(`/rooms/${roomId}/furniture`).then(r => setFurniture(r.data)).catch(() => {});
    if (user) api.get(`/tracks/user/${user.id}`).then(r => setMyTracks(r.data)).catch(() => {});
  }, [roomId, user]);

  useEffect(() => {
    if (!socket || !roomId) return;
    socket.emit(SOCKET_EVENTS.AVATAR_DANCE_CHANGE, { roomId, animation: myAnimation });
  }, [socket, roomId, myAnimation]);

  useEffect(() => {
    if (!socket) return;
    const handler = ({ userId, animation }) =>
      setMemberAnimations(prev => ({ ...prev, [userId]: animation }));
    const layoutHandler = ({ furniture: f }) => setFurniture(f);
    socket.on(SOCKET_EVENTS.AVATAR_DANCE_CHANGE, handler);
    socket.on(SOCKET_EVENTS.ROOM_LAYOUT_UPDATED, layoutHandler);
    return () => {
      socket.off(SOCKET_EVENTS.AVATAR_DANCE_CHANGE, handler);
      socket.off(SOCKET_EVENTS.ROOM_LAYOUT_UPDATED, layoutHandler);
    };
  }, [socket]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  const enrichedMembers = (() => {
    if (!user) return members;
    const withoutMe = members.filter(m => m.userId !== user.id);
    return [...withoutMe, {
      userId: user.id,
      username: user.username,
      avatar_config: user.avatar_config || {},
      x_percent: myX,
      y_percent: myY,
    }];
  })();

  const handleFloorClick = useCallback((xPct, yPct) => {
    setMyX(xPct);
    setMyY(yPct);
    sendMove(xPct, yPct);
  }, [sendMove]);

  // ─── Host playback controls ───────────────────────────────────────────────
  const handlePlay = useCallback(() => {
    if (!playbackState?.trackId) return;
    socket?.emit(SOCKET_EVENTS.PLAYBACK_PLAY, { roomId, trackId: playbackState.trackId, positionMs: currentTime * 1000 });
  }, [socket, roomId, playbackState, currentTime]);

  const handlePause = useCallback(() => {
    socket?.emit(SOCKET_EVENTS.PLAYBACK_PAUSE, { roomId, positionMs: currentTime * 1000 });
  }, [socket, roomId, currentTime]);

  const handleSeek = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ms = ((e.clientX - rect.left) / rect.width) * duration * 1000;
    socket?.emit(SOCKET_EVENTS.PLAYBACK_SEEK, { roomId, positionMs: ms });
  }, [socket, roomId, duration]);

  const addToQueue = useCallback((track) => {
    if (!queue.find(t => t.id === track.id)) {
      const next = [...queue, track];
      updateQueue(next);
      if (!playbackState?.trackId) {
        socket?.emit(SOCKET_EVENTS.PLAYBACK_PLAY, { roomId, trackId: track.id, positionMs: 0 });
      }
    }
  }, [queue, updateQueue, playbackState, socket, roomId]);

  // ─── Room builder ─────────────────────────────────────────────────────────
  const handleMoveFurniture = useCallback((id, tile_x, tile_y) => {
    setFurniture(prev => prev.map(f => f.id === id ? { ...f, tile_x, tile_y } : f));
  }, []);

  const handleSaveLayout = useCallback(async () => {
    setSavingLayout(true);
    try {
      const saved = await api.post(`/rooms/${roomId}/furniture`, { items: furniture });
      setFurniture(saved.data);
      socket?.emit(SOCKET_EVENTS.ROOM_LAYOUT_UPDATED, { roomId, furniture: saved.data });
      setEditMode(false);
    } catch {}
    finally { setSavingLayout(false); }
  }, [furniture, roomId, socket]);

  const currentTrack = queue.find(t => t.id === playbackState?.trackId);

  function fmt(s) {
    if (!s || isNaN(s)) return '0:00';
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
  }

  if (!room) return <div className={styles.loading}>Loading room…</div>;

  return (
    <div className={`${styles.page} fillPage ${room.theme}`}>

      {isHost && editMode && (
        <RoomBuilder
          furniture={furniture}
          onUpdate={setFurniture}
          onSave={handleSaveLayout}
          saving={savingLayout}
        />
      )}

      <div className={styles.main}>
        {/* Room header */}
        <div className={styles.roomHeader}>
          <div className={styles.roomHeaderLeft}>
            <span className={styles.roomName}>{room.name}</span>
            <span className={styles.listenerCount}>{members.length} listening</span>
          </div>
          <div className={styles.roomHeaderRight}>
            {isHost && (
              <button
                className={`${styles.editBtn} ${editMode ? styles.editActive : ''}`}
                onClick={() => setEditMode(e => !e)}
              >
                {editMode ? '✓ Done Editing' : '✏️ Edit Room'}
              </button>
            )}
            <button className={styles.iconBtn} onClick={() => setQueueOpen(o => !o)} title="Queue">☰</button>
            <button className={styles.iconBtn} onClick={() => setChatOpen(o => !o)} title="Chat">💬</button>
          </div>
        </div>

        {/* Isometric room canvas */}
        <div className={styles.canvasWrap}>
          <IsoRoom
            theme={room.theme}
            furniture={furniture}
            members={enrichedMembers}
            currentUserId={user?.id}
            animations={{ ...memberAnimations, [user?.id]: myAnimation }}
            bubbles={bubbles}
            reactions={reactions}
            editMode={editMode}
            selectedId={selectedFurnitureId}
            onSelectFurniture={setSelectedFurnitureId}
            onMoveFurniture={handleMoveFurniture}
            onFloorClick={handleFloorClick}
          />
        </div>

        {/* Now playing + controls */}
        <div className={styles.nowPlaying}>
          <div className={styles.trackInfo}>
            {currentTrack?.cover_art_url
              ? <img src={currentTrack.cover_art_url} className={styles.trackArt} alt=""/>
              : <div className={styles.trackArtPlaceholder}/>}
            <div>
              <p className={styles.trackTitle}>{currentTrack?.title || 'Nothing playing'}</p>
              <p className={styles.trackArtist}>{currentTrack?.artist_name || '—'}</p>
            </div>
          </div>

          {isHost ? (
            <div className={styles.hostControls}>
              <button onClick={isPlaying ? handlePause : handlePlay} className={styles.playBtn}>
                {isPlaying
                  ? <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                  : <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M8 5v14l11-7z"/></svg>}
              </button>
              <div className={styles.seekRow}>
                <span className={styles.time}>{fmt(currentTime)}</span>
                <div className={styles.seekBar} onClick={handleSeek}>
                  <div className={styles.seekFill} style={{ width: duration ? `${(currentTime/duration)*100}%` : '0%' }}/>
                </div>
                <span className={styles.time}>{fmt(duration)}</span>
              </div>
            </div>
          ) : (
            <div className={styles.listeningBadge}>
              <div className={styles.liveDot}/>
              Listening live
            </div>
          )}

          {/* Reaction bar */}
          <div className={styles.reactionBar}>
            {REACTIONS.map(emoji => (
              <button
                key={emoji}
                className={styles.reactionBtn}
                onClick={() => sendReaction(emoji)}
                title={emoji}
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Dance picker */}
          <div className={styles.dancePicker}>
            {DANCE_MOVES.map(m => (
              <button
                key={m.id}
                className={`${styles.danceBtn} ${chosenDance === m.id ? styles.danceActive : ''}`}
                onClick={() => setChosenDance(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Queue panel */}
      {queueOpen && (
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Queue</h3>
            <button className={styles.panelClose} onClick={() => setQueueOpen(false)}>✕</button>
          </div>
          <div className={styles.queueList}>
            {queue.map((t, i) => (
              <div key={t.id} className={`${styles.queueRow} ${t.id === playbackState?.trackId ? styles.queueActive : ''}`}>
                <span className={styles.qNum}>{i+1}</span>
                <span className={styles.qTitle}>{t.title}</span>
                {isHost && <button className={styles.removeBtn} onClick={() => updateQueue(queue.filter(q => q.id !== t.id))}>✕</button>}
              </div>
            ))}
            {queue.length === 0 && <p className={styles.empty}>Queue is empty</p>}
          </div>
          {isHost && (
            <>
              <p className={styles.panelSubtitle}>Your tracks</p>
              <div className={styles.queueList}>
                {myTracks.map(t => (
                  <div key={t.id} className={styles.queueRow}>
                    <span className={styles.qTitle}>{t.title}</span>
                    <button className={styles.addBtn} onClick={() => addToQueue(t)}>+</button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Chat panel */}
      {chatOpen && (
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Chat</h3>
            <button className={styles.panelClose} onClick={() => setChatOpen(false)}>✕</button>
          </div>
          <div className={styles.chatMessages}>
            {chat.map((msg, i) => (
              <div key={i} className={styles.chatMsg}>
                <span className={styles.chatUser}>{msg.username}</span>
                <span className={styles.chatText}>{msg.text}</span>
              </div>
            ))}
            {chat.length === 0 && <p className={styles.empty}>No messages yet</p>}
            <div ref={chatEndRef}/>
          </div>
          <form className={styles.chatForm} onSubmit={e => {
            e.preventDefault();
            if (!chatInput.trim()) return;
            sendChat(chatInput, user.id, user.username);
            setChatInput('');
          }}>
            <input value={chatInput} onChange={e => setChatInput(e.target.value)}
              className={styles.chatInput} placeholder="Say something…" maxLength={500}/>
            <button type="submit" className={styles.chatSend}>→</button>
          </form>
        </div>
      )}
    </div>
  );
}
