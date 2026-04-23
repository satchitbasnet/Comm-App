export type CommunityRole = "owner" | "moderator" | "member";

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  avatarUrl?: string;
  bio?: string;
}

export interface Community {
  id: string;
  slug: string;
  name: string;
  description: string;
  ownerId: string;
}

export interface CommunityMembership {
  id: string;
  userId: string;
  communityId: string;
  role: CommunityRole;
  active: boolean;
}

export type MediaKind = "gif" | "video";

export interface PostMedia {
  id: string;
  kind: MediaKind;
  url: string;
  durationSeconds?: number;
}

export interface CommunityPost {
  id: string;
  communityId: string;
  authorId: string;
  content: string;
  media?: PostMedia;
  createdAt: string;
}
