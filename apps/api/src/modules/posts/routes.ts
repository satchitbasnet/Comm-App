import { Router } from "express";
import type { CommunityPost, PostMedia } from "@comm-app/shared-types";
import {
  createId,
  ensureMembership,
  nowIso,
  store,
  validateVideoDuration
} from "../../lib/store";

const postsRouter = Router();

postsRouter.post("/", (req, res) => {
  const { authorId, communityId, content, media } = req.body as {
    authorId?: string;
    communityId?: string;
    content?: string;
    media?: PostMedia;
  };
  if (!authorId || !communityId || !content) {
    return res.status(400).json({ error: "authorId, communityId, content required." });
  }
  const community = store.communities.find((entry) => entry.id === communityId);
  if (!community) {
    return res.status(404).json({ error: "Community not found." });
  }

  try {
    ensureMembership(authorId, communityId);
    validateVideoDuration(media);
  } catch (error) {
    return res.status(403).json({ error: (error as Error).message });
  }

  const post: CommunityPost = {
    id: createId(),
    authorId,
    communityId,
    content,
    media,
    createdAt: nowIso()
  };
  store.posts.push(post);
  return res.status(201).json(post);
});

postsRouter.get("/community/:communityId", (req, res) => {
  const communityPosts = store.posts
    .filter((entry) => entry.communityId === req.params.communityId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return res.json(communityPosts);
});

export { postsRouter };
