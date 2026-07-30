require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const app = express();

/*
 * memoryStorage mantiene temporaneamente il file in RAM.
 * Non è necessario salvarlo sul disco perché il progetto
 * deve restituire soltanto i metadati.
 */
const storage = multer.memoryStorage();

const upload = multer({
  storage
});

app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

/*
 * Il nome "upfile" deve corrispondere esattamente
 * all'attributo name dell'input HTML.
 */
app.post("/api/fileanalyse", upload.single("upfile"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      error: "No file uploaded"
    });
  }

  return res.json({
    name: req.file.originalname,
    type: req.file.mimetype,
    size: req.file.size
  });
});

/*
 * Gestione degli errori provenienti da Multer.
 */
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      error: error.message
    });
  }

  if (error) {
    return res.status(500).json({
      error: "File upload failed"
    });
  }

  return next();
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`File Metadata Microservice listening on port ${port}`);
});