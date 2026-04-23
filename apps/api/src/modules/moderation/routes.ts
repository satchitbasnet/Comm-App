import { Router } from "express";
import { canModerate, createId, nowIso, store } from "../../lib/store";

const moderationRouter = Router();

moderationRouter.post("/reports", (req, res) => {
  const { reporterId, communityId, targetType, targetId, reason } = req.body as {
    reporterId?: string;
    communityId?: string;
    targetType?: "post" | "user";
    targetId?: string;
    reason?: string;
  };
  if (!reporterId || !communityId || !targetType || !targetId || !reason) {
    return res.status(400).json({ error: "Missing report fields." });
  }
  const report = {
    id: createId(),
    reporterId,
    communityId,
    targetType,
    targetId,
    reason,
    createdAt: nowIso()
  };
  store.reports.push(report);
  return res.status(201).json(report);
});

moderationRouter.post("/remove-post", (req, res) => {
  const { actorId, communityId, postId } = req.body as {
    actorId?: string;
    communityId?: string;
    postId?: string;
  };
  if (!actorId || !communityId || !postId) {
    return res.status(400).json({ error: "actorId, communityId, postId required." });
  }
  if (!canModerate(actorId, communityId)) {
    return res.status(403).json({ error: "Moderator access required." });
  }
  const before = store.posts.length;
  store.posts = store.posts.filter((post) => post.id !== postId);
  if (store.posts.length === before) {
    return res.status(404).json({ error: "Post not found." });
  }
  store.moderationActions.push({
    id: createId(),
    actorId,
    communityId,
    action: "remove_post",
    targetId: postId,
    createdAt: nowIso()
  });
  return res.json({ success: true });
});

moderationRouter.post("/ban-member", (req, res) => {
  const { actorId, communityId, userId } = req.body as {
    actorId?: string;
    communityId?: string;
    userId?: string;
  };
  if (!actorId || !communityId || !userId) {
    return res.status(400).json({ error: "actorId, communityId, userId required." });
  }
  if (!canModerate(actorId, communityId)) {
    return res.status(403).json({ error: "Moderator access required." });
  }
  const membership = store.memberships.find(
    (entry) => entry.userId === userId && entry.communityId === communityId
  );
  if (!membership) {
    return res.status(404).json({ error: "Membership not found." });
  }
  membership.active = false;
  store.moderationActions.push({
    id: createId(),
    actorId,
    communityId,
    action: "ban_member",
    targetId: userId,
    createdAt: nowIso()
  });
  return res.json({ success: true });
});

moderationRouter.get("/actions/:communityId", (req, res) => {
  const actions = store.moderationActions.filter(
    (entry) => entry.communityId === req.params.communityId
  );
  return res.json(actions);
});

export { moderationRouter };
