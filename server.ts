import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("gml_pro.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS library (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    prompt TEXT,
    code TEXT,
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    prompt TEXT,
    code TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/library", (req, res) => {
    const codes = db.prepare("SELECT * FROM library ORDER BY created_at DESC").all();
    res.json(codes);
  });

  app.post("/api/library", (req, res) => {
    const { title, prompt, code, category } = req.body;
    const info = db.prepare(
      "INSERT INTO library (title, prompt, code, category) VALUES (?, ?, ?, ?)"
    ).run(title, prompt, code, category);
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/library/:id", (req, res) => {
    db.prepare("DELETE FROM library WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/history", (req, res) => {
    const history = db.prepare("SELECT * FROM history ORDER BY created_at DESC LIMIT 20").all();
    res.json(history);
  });

  app.post("/api/history", (req, res) => {
    const { prompt, code } = req.body;
    db.prepare("INSERT INTO history (prompt, code) VALUES (?, ?)").run(prompt, code);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
