require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.set("trust proxy", true);

app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.get("/api/whoami", (req, res) => {
  const forwardedFor = req.headers["x-forwarded-for"];

  const ipaddress = forwardedFor
    ? forwardedFor.split(",")[0].trim()
    : req.ip;

  const language = req.headers["accept-language"] || "";
  const software = req.headers["user-agent"] || "";

  res.json({
    ipaddress,
    language,
    software
  });
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Request Header Parser listening on port ${port}`);
});