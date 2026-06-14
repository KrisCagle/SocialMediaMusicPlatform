// Socket event names — single source of truth for client and server
const SOCKET_EVENTS = {
  // Client emits
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  PLAYBACK_PLAY: 'playback:play',
  PLAYBACK_PAUSE: 'playback:pause',
  PLAYBACK_SEEK: 'playback:seek',
  PLAYBACK_NEXT: 'playback:next',
  CHAT_MESSAGE: 'chat:message',

  // Server broadcasts
  ROOM_USER_JOINED: 'room:user_joined',
  ROOM_USER_LEFT: 'room:user_left',
  PLAYBACK_SYNC: 'playback:sync',
  PLAYBACK_STATE: 'playback:state',
  CHAT_NEW_MESSAGE: 'chat:new_message',
  ROOM_QUEUE_UPDATED: 'room:queue_updated',
  ROOM_ERROR: 'room:error',
  ROOM_LAYOUT_UPDATED: 'room:layout_updated',
  AVATAR_DANCE_CHANGE: 'avatar:dance_change',
  AVATAR_POSITIONS: 'avatar:positions',
  AVATAR_MOVE: 'avatar:move',
  AVATAR_REACTION: 'avatar:reaction',
  ROOM_CURRENT_STATE: 'room:current_state',
};

const ROOM_THEMES = {
  STUDIO: 'theme-studio',
  NEON: 'theme-neon',
  CRATE: 'theme-crate',
  CLOUD: 'theme-cloud',
};

const MAX_TRACK_SIZE_MB = 50;
const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/flac', 'audio/ogg', 'audio/x-flac'];

export { SOCKET_EVENTS, ROOM_THEMES, MAX_TRACK_SIZE_MB, ALLOWED_AUDIO_TYPES };
