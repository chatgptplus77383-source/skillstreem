import {
    User,
    Video,
    Comment,
    Playlist,
    PlaylistVideo,
    WatchHistory,
    SavedVideo,
    UserProfile
} from "@shared/schema";

export const memDb = {
    users: new Map<string, User>(),
    videos: new Map<string, Video>(),
    comments: new Map<string, Comment>(),
    playlists: new Map<string, Playlist>(),
    playlistVideos: new Map<string, PlaylistVideo>(),
    watchHistory: new Map<string, WatchHistory>(),
    savedVideos: new Map<string, SavedVideo>(),
    userProfiles: new Map<string, UserProfile>(),
};
