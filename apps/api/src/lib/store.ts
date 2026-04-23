import { nanoid } from "nanoid";
import type {
  Community,
  CommunityMembership,
  CommunityPost,
  CommunityRole,
  PostMedia,
  UserProfile
} from "@comm-app/shared-types";

export interface ReportRecord {
  id: string;
  reporterId: string;
  communityId: string;
  targetType: "post" | "user";
  targetId: string;
  reason: string;
  createdAt: string;
}

export interface ModerationAction {
  id: string;
  communityId: string;
  actorId: string;
  action: "remove_post" | "ban_member";
  targetId: string;
  createdAt: string;
}

export interface InMemoryStore {
  users: UserProfile[];
  communities: Community[];
  memberships: CommunityMembership[];
  posts: CommunityPost[];
  reports: ReportRecord[];
  moderationActions: ModerationAction[];
}

export const store: InMemoryStore = {
  users: [],
  communities: [],
  memberships: [],
  posts: [],
  reports: [],
  moderationActions: []
};

export const createId = (): string => nanoid(12);
export const nowIso = (): string => new Date().toISOString();

export const resolveRole = (
  userId: string,
  communityId: string
): CommunityRole | null => {
  const membership = store.memberships.find(
    (m) => m.userId === userId && m.communityId === communityId && m.active
  );
  return membership?.role ?? null;
};

export const canModerate = (userId: string, communityId: string): boolean => {
  const role = resolveRole(userId, communityId);
  return role === "owner" || role === "moderator";
};

export const ensureMembership = (userId: string, communityId: string): void => {
  const membership = store.memberships.find(
    (m) => m.userId === userId && m.communityId === communityId && m.active
  );
  if (!membership) {
    throw new Error("You must join the community before posting.");
  }
};

export const validateVideoDuration = (media?: PostMedia): void => {
  if (!media || media.kind !== "video") {
    return;
  }
  if (!media.durationSeconds || media.durationSeconds <= 0) {
    throw new Error("Video duration is required.");
  }
  if (media.durationSeconds > 90) {
    throw new Error("Video length cannot exceed 90 seconds.");
  }
};
