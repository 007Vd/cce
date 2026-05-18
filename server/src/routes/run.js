const express = require("express");
const axios = require("axios");
const router = express.Router();

const LANGUAGE_MAP = {
  javascript: 63, // Node.js
  python: 71,     // Python 3
  cpp: 54,        // C++
};

router.post("/", async (req, res) => {
  const { code, language } = req.body;

  try {
    const response = await axios.post(
      "https://judge0-ce.p.rapidapi.com/submissions?wait=true",
      {
        source_code: code,
        language_id: LANGUAGE_MAP[language],
      },
      {
        headers: {
          "Content-Type": "application/json",
          "X-RapidAPI-Key": process.env.JUDGE0_API_KEY,
          "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
        },
      }
    );

    res.json({
      output:
        response.data.stdout ||
        response.data.stderr ||
        response.data.compile_output ||
        "No output",
    });
  } catch (err) {
    res.status(500).json({ error: "Execution failed" });
  }
});

module.exports = router;
