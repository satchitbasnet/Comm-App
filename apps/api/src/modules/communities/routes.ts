import { Router } from "express";
import type { Community, CommunityMembership } from "@comm-app/shared-types";
import { createId, nowIso, store } from "../../lib/store";

const communitiesRouter = Router();

communitiesRouter.post("/", (req, res) => {
  const { ownerId, slug, name, description } = req.body as {
    ownerId?: string;
    slug?: string;
    name?: string;
    description?: string;
  };
  if (!ownerId || !slug || !name || !description) {
    return res.status(400).json({ error: "ownerId, slug, name, description required." });
  }
  if (!store.users.some((user) => user.id === ownerId)) {
    return res.status(404).json({ error: "Owner user not found." });
  }
  const slugTaken = store.communities.some(
    (community) => community.slug.toLowerCase() === slug.toLowerCase()
  );
  if (slugTaken) {
    return res.status(409).json({ error: "Community slug already used." });
  }
  const community: Community = { id: createId(), ownerId, slug, name, description };
  store.communities.push(community);

  const membership: CommunityMembership = {
    id: createId(),
    userId: ownerId,
    communityId: community.id,
    role: "owner",
    active: true
  };
  store.memberships.push(membership);

  return res.status(201).json({ community, createdAt: nowIso() });
});

communitiesRouter.get("/", (_req, res) => {
  return res.json(store.communities);
});

communitiesRouter.post("/:communityId/join", (req, res) => {
  const { userId } = req.body as { userId?: string };
  const { communityId } = req.params;
  if (!userId) {
    return res.status(400).json({ error: "userId is required." });
  }
  const community = store.communities.find((candidate) => candidate.id === communityId);
  if (!community) {
    return res.status(404).json({ error: "Community not found." });
  }
  const existing = store.memberships.find(
    (membership) => membership.userId === userId && membership.communityId === communityId
  );
  if (existing) {
    existing.active = true;
    return res.json(existing);
  }
  const membership: CommunityMembership = {
    id: createId(),
    userId,
    communityId,
    role: "member",
    active: true
  };
  store.memberships.push(membership);
  return res.status(201).json(membership);
});

communitiesRouter.post("/:communityId/leave", (req, res) => {
  const { userId } = req.body as { userId?: string };
  const { communityId } = req.params;
  if (!userId) {
    return res.status(400).json({ error: "userId is required." });
  }
  const membership = store.memberships.find(
    (entry) => entry.userId === userId && entry.communityId === communityId && entry.active
  );
  if (!membership) {
    return res.status(404).json({ error: "Membership not found." });
  }
  if (membership.role === "owner") {
    return res.status(400).json({ error: "Owner cannot leave their own community." });
  }
  membership.active = false;
  return res.json({ success: true });
});

export { communitiesRouter };
