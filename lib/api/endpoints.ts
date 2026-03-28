export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    REFRESH: "/auth/refresh",
    VALIDATE: "/auth/validate",
  },
  // Organizations (public list only)
  ORGANIZATIONS: {
    LIST: "/organizations",
  },
  // Users (under auth namespace)
  USERS: {
    LIST: "/auth/users",
    GET: (id: string) => `/auth/users/${id}`,
    UPDATE: (id: string) => `/auth/users/${id}`,
    DELETE: (id: string) => `/auth/users/${id}`,
  },
  // Media
  MEDIA: {
    LIST: "/media",
    GET: (id: string) => `/media/${id}`,
    UPLOAD: "/media",
    DELETE: (id: string) => `/media/${id}`,
    STREAM: (id: string) => `/media/${id}/stream`,
    FILE: (id: string) => `/media/${id}/file`,
    TAGS: (id: string) => `/media/${id}/tags`,
    TAG: (id: string, tagId: string) => `/media/${id}/tags/${tagId}`,
  },
  // Health
  HEALTH: {
    ROOT: "/health",
    DB: "/health/db",
  },
  // Sectors
  SECTORS: {
    LIST: "/sectors",
    GET: (id: string) => `/sectors/${id}`,
  },
  // Field of play
  FIELD_OF_PLAY: {
    LIST: "/field-of-play",
    GET: (id: string) => `/field-of-play/${id}`,
  },
  // Sessions
  SESSIONS: {
    LIST: "/sessions",
    GET: (id: string) => `/sessions/${id}`,
    CREATE: "/sessions",
    UPDATE: (id: string) => `/sessions/${id}`,
    DELETE: (id: string) => `/sessions/${id}`,
    ACTIVATE: (id: string) => `/sessions/${id}/activate`,
  },
} as const;
