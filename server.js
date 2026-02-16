const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", function (req, res) {
  res.json({ ok: true });
});
app.get("/net-test", async function (req, res) {
  try {
    const r = await fetch("https://api.openai.com/v1/models", {
      headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY }
    });
    const txt = await r.text();
    res.status(r.status).send(txt);
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});
app.post("/analyze", async function (req, res) {
  try {
    const text = req.body.text;

    if (!text) {
      return res.status(400).json({ error: "Missing text" });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "Missing OPENAI_API_KEY" });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a calm and rational analyst. Output JSON only." },
          { role: "user", content: text }
        ],
        temperature: 0.2
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    const output = data.choices[0].message.content;

    res.json({ ok: true, raw: output });

  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, function () {
  console.log("Server running on port " + PORT);
});

