const express = require("express");
const cors = require("cors");
const { process: processData } = require("./processor");

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Identity — fill in your details ─────────────────────────────────────────
const IDENTITY = {
  user_id: "Anurag Kumar Singh_07112004",       // ← REPLACE with fullname_ddmmyyyy
  email_id: "anurag1101.be23@chitkarauniversity.edu.in",   // ← REPLACE with your college email
  college_roll_number: "2311981101",        // ← REPLACE with your roll number
};

// ─── POST /bfhl ───────────────────────────────────────────────────────────────
app.post("/bfhl", (req, res) => {
  try {
    const { data } = req.body;

    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: "'data' must be a non-empty array." });
    }

    const { hierarchies, invalidEntries, duplicateEdges, summary } =
      processData(data);

    return res.status(200).json({
      ...IDENTITY,
      hierarchies,
      invalid_entries: invalidEntries,
      duplicate_edges: duplicateEdges,
      summary,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => res.json({ status: "ok", route: "POST /bfhl" }));

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`BFHL API running on port ${PORT}`));
