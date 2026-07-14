import "dotenv/config";
import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.routes";
import { coachesRouter } from "./routes/coaches.routes";
import { sessionsRouter } from "./routes/sessions.routes";
import { conversationsRouter } from "./routes/conversations.routes";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") ?? "*",
  })
);
// Default limit (100kb) is too small for base64-encoded coach photos.
app.use(express.json({ limit: "8mb" }));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/coaches", coachesRouter);
app.use("/api/sessions", sessionsRouter);
app.use("/api/conversations", conversationsRouter);

// Centralized error handler — catches anything a route forgot to try/catch
// so a bug returns a clean 500 instead of crashing the process.
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our end." });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => {
  console.log(`PitchSide API listening on port ${port}`);
});
