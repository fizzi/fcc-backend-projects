require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

/*
  Endpoint senza parametro.

  Restituisce data e ora correnti.
*/
app.get("/api", (req, res) => {
  const currentDate = new Date();

  res.json({
    unix: currentDate.getTime(),
    utc: currentDate.toUTCString()
  });
});

/*
  Endpoint con data oppure timestamp Unix.
*/
app.get("/api/:date", (req, res) => {
  const dateParameter = req.params.date;

  let date;

  /*
    Se il parametro contiene soltanto cifre,
    viene interpretato come timestamp Unix in millisecondi.
  */
  if (/^\d+$/.test(dateParameter)) {
    date = new Date(Number(dateParameter));
  } else {
    date = new Date(dateParameter);
  }

  /*
    Una data non valida produce NaN con getTime().
  */
  if (Number.isNaN(date.getTime())) {
    return res.json({
      error: "Invalid Date"
    });
  }

  return res.json({
    unix: date.getTime(),
    utc: date.toUTCString()
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log(`Your app is listening on port ${listener.address().port}`);
});