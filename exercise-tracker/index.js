require("dotenv").config();

const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const users = [];
const exercises = [];

/**
 * Crea un identificatore simile a un MongoDB ObjectId:
 * 24 caratteri esadecimali.
 */
function createId() {
  return crypto.randomBytes(12).toString("hex");
}

function findUserById(userId) {
  return users.find((user) => user._id === userId);
}

function parseExerciseDate(value) {
  if (typeof value !== "string" || value.trim() === "") {
    return new Date();
  }

  return new Date(value);
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

/**
 * Crea un utente.
 *
 * POST /api/users
 * Body: username=fcc_test
 */
app.post("/api/users", (req, res) => {
  const username = req.body.username;

  if (typeof username !== "string" || username.trim() === "") {
    return res.status(400).json({
      error: "Username is required"
    });
  }

  const user = {
    username: username.trim(),
    _id: createId()
  };

  users.push(user);

  return res.json(user);
});

/**
 * Restituisce tutti gli utenti.
 *
 * GET /api/users
 */
app.get("/api/users", (req, res) => {
  return res.json(users);
});

/**
 * Aggiunge un esercizio a un utente.
 *
 * POST /api/users/:_id/exercises
 *
 * Body:
 * description=test
 * duration=60
 * date=1990-01-01
 */
app.post("/api/users/:_id/exercises", (req, res) => {
  const user = findUserById(req.params._id);

  if (!user) {
    return res.status(404).json({
      error: "Unknown user"
    });
  }

  const description = req.body.description;
  const duration = Number(req.body.duration);
  const exerciseDate = parseExerciseDate(req.body.date);

  if (
    typeof description !== "string" ||
    description.trim() === ""
  ) {
    return res.status(400).json({
      error: "Description is required"
    });
  }

  if (!Number.isFinite(duration)) {
    return res.status(400).json({
      error: "Duration must be a number"
    });
  }

  if (Number.isNaN(exerciseDate.getTime())) {
    return res.status(400).json({
      error: "Invalid date"
    });
  }

  const exercise = {
    userId: user._id,
    description: description.trim(),
    duration,
    date: exerciseDate
  };

  exercises.push(exercise);

  return res.json({
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date.toDateString(),
    _id: user._id
  });
});

/**
 * Restituisce il log degli esercizi.
 *
 * GET /api/users/:_id/logs
 * GET /api/users/:_id/logs?from=1990-01-01
 * GET /api/users/:_id/logs?to=2026-12-31
 * GET /api/users/:_id/logs?limit=5
 */
app.get("/api/users/:_id/logs", (req, res) => {
  const user = findUserById(req.params._id);

  if (!user) {
    return res.status(404).json({
      error: "Unknown user"
    });
  }

  let userExercises = exercises.filter(
    (exercise) => exercise.userId === user._id
  );

  if (req.query.from) {
    const fromDate = new Date(req.query.from);

    if (!Number.isNaN(fromDate.getTime())) {
      userExercises = userExercises.filter(
        (exercise) => exercise.date >= fromDate
      );
    }
  }

  if (req.query.to) {
    const toDate = new Date(req.query.to);

    if (!Number.isNaN(toDate.getTime())) {
      userExercises = userExercises.filter(
        (exercise) => exercise.date <= toDate
      );
    }
  }

  if (req.query.limit !== undefined) {
    const limit = Number.parseInt(req.query.limit, 10);

    if (Number.isInteger(limit) && limit >= 0) {
      userExercises = userExercises.slice(0, limit);
    }
  }

  const log = userExercises.map((exercise) => ({
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date.toDateString()
  }));

  return res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log
  });
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Exercise Tracker listening on port ${port}`);
});