import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

interface InquiryRecord {
  referenceId: string;
  name: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  timeline: string;
  details: string;
  receivedAt: string;
}

const submittedInquiries: InquiryRecord[] = [];

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post("/api/inquiries", (req: Request, res: Response) => {
    const body = req.body ?? {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const company = typeof body.company === "string" ? body.company.trim() : "";
    const projectType = typeof body.projectType === "string" ? body.projectType.trim() : "website";
    const budget = typeof body.budget === "string" ? body.budget.trim() : "discuss";
    const timeline = typeof body.timeline === "string" ? body.timeline.trim() : "flexible";
    const details = typeof body.details === "string" ? body.details.trim() : "";

    if (!name || name.length < 2) {
      res.status(400).json({ error: "Please enter your full name." });
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please enter a valid work email address." });
      return;
    }
    if (!details || details.length < 10) {
      res.status(400).json({
        error: "Please share a brief description of your project (at least 10 characters).",
      });
      return;
    }

    const referenceId = `EK-${Date.now().toString(36).toUpperCase()}`;
    const record: InquiryRecord = {
      referenceId,
      name,
      email,
      company,
      projectType,
      budget,
      timeline,
      details,
      receivedAt: new Date().toISOString(),
    };

    submittedInquiries.push(record);
    res.status(201).json({
      referenceId: record.referenceId,
      receivedAt: record.receivedAt,
      message: `Thanks, ${name}! Your project inquiry (${referenceId}) has been received. Emad will review your brief and respond within 1 business day.`,
    });
  });

  if (!isProduction) {
    app.use(express.static(path.resolve(__dirname, "public")));
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
