import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { authRouter } from "./modules/auth/routes";
import { communitiesRouter } from "./modules/communities/routes";
import { postsRouter } from "./modules/posts/routes";
import { mediaRouter } from "./modules/media/routes";
import { moderationRouter } from "./modules/moderation/routes";

dotenv.config();

const app = express();
const port = Number(process.env.API_PORT ?? 4000);

app.use(cors());
app.use(express.json({ limit: "15mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);
app.use("/communities", communitiesRouter);
app.use("/posts", postsRouter);
app.use("/media", mediaRouter);
app.use("/moderation", moderationRouter);

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API running on http://localhost:${port}`);
});
