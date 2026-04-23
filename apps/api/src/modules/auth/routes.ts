import { Router } from "express";
import type { UserProfile } from "@comm-app/shared-types";
import { createId, store } from "../../lib/store";

const authRouter = Router();

authRouter.post("/signup", (req, res) => {
  const { email, username } = req.body as { email?: string; username?: string };
  if (!email || !username) {
    return res.status(400).json({ error: "email and username are required." });
  }

  const exists = store.users.some(
    (user) => user.email.toLowerCase() === email.toLowerCase()
  );
  if (exists) {
    return res.status(409).json({ error: "Email already registered." });
  }

  const user: UserProfile = {
    id: createId(),
    email,
    username
  };
  store.users.push(user);
  return res.status(201).json(user);
});

authRouter.patch("/profile/:userId", (req, res) => {
  const { userId } = req.params;
  const user = store.users.find((candidate) => candidate.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }
  const { bio, avatarUrl, username } = req.body as {
    bio?: string;
    avatarUrl?: string;
    username?: string;
  };
  if (typeof bio === "string") user.bio = bio;
  if (typeof avatarUrl === "string") user.avatarUrl = avatarUrl;
  if (typeof username === "string") user.username = username;
  return res.json(user);
});

authRouter.get("/profile/:userId", (req, res) => {
  const user = store.users.find((candidate) => candidate.id === req.params.userId);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }
  return res.json(user);
});

export { authRouter };
