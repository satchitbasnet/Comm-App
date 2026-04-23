import { Router } from "express";

const mediaRouter = Router();

mediaRouter.post("/gif/search", (req, res) => {
  const { query } = req.body as { query?: string };
  if (!query) {
    return res.status(400).json({ error: "query is required." });
  }

  // Placeholder response to keep API contract stable before real Tenor integration.
  return res.json({
    items: [
      {
        id: "sample-gif-1",
        title: "Sample GIF",
        url: "https://media.tenor.com/sample.gif"
      }
    ]
  });
});

export { mediaRouter };
