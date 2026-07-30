require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const app = express();

/*
 * Conserva temporaneamente il file in memoria.
 */
const upload = multer({
  storage: multer.memoryStorage()
});

app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

/*
 * freeCodeCamp invia il file usando il campo "upfile".
 */
app.post(
  "/api/fileanalyse",
  upload.single("upfile"),
  (req, res) => {
    if (!req.file) {
      return res.json({
        error: "No file uploaded"
      });
    }

    return res.json({
      name: req.file.originalname,
      type: req.file.mimetype,
      size: req.file.size
    });
  }
);

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`File Metadata Microservice running on port ${port}`);
});