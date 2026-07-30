require("dotenv").config();

const express = require("express");
const cors = require("cors");
const dns = require("dns");
const path = require("path");

const app = express();

app.use(cors({ optionsSuccessStatus: 200 }));

// Middleware necessario per leggere i dati inviati dal form HTML.
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

const urls = [];
let nextShortUrl = 1;

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

/*
  Crea un nuovo URL abbreviato.

  Input atteso:
  url=https://www.freecodecamp.org
*/
app.post("/api/shorturl", (req, res) => {
  const submittedUrl = req.body.url;

  if (
    typeof submittedUrl !== "string" ||
    submittedUrl.trim() === ""
  ) {
    return res.json({
      error: "invalid url"
    });
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(submittedUrl);
  } catch {
    return res.json({
      error: "invalid url"
    });
  }

  /*
    freeCodeCamp si aspetta URL HTTP o HTTPS.
    Protocolli come ftp:, file: e javascript: devono essere rifiutati.
  */
  if (
    parsedUrl.protocol !== "http:" &&
    parsedUrl.protocol !== "https:"
  ) {
    return res.json({
      error: "invalid url"
    });
  }

  dns.lookup(parsedUrl.hostname, (error) => {
    if (error) {
      return res.json({
        error: "invalid url"
      });
    }

    /*
      Se l'URL è già stato registrato, restituiamo
      lo stesso short_url invece di crearne uno nuovo.
    */
    const existingUrl = urls.find(
      (item) => item.original_url === submittedUrl
    );

    if (existingUrl) {
      return res.json({
        original_url: existingUrl.original_url,
        short_url: existingUrl.short_url
      });
    }

    const newUrl = {
      original_url: submittedUrl,
      short_url: nextShortUrl
    };

    urls.push(newUrl);
    nextShortUrl += 1;

    return res.json({
      original_url: newUrl.original_url,
      short_url: newUrl.short_url
    });
  });
});

/*
  Visita un URL abbreviato.

  Esempio:
  /api/shorturl/1
*/
app.get("/api/shorturl/:shortUrl", (req, res) => {
  const shortUrl = Number(req.params.shortUrl);

  const storedUrl = urls.find(
    (item) => item.short_url === shortUrl
  );

  if (!storedUrl) {
    return res.json({
      error: "No short URL found for the given input"
    });
  }

  return res.redirect(storedUrl.original_url);
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`URL Shortener listening on port ${port}`);
});