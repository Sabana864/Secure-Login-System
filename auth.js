const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db');

const router = express.Router();

/* ---------------- REGISTER ---------------- */
router.post('/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.send("All fields required");
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO users (username, password) VALUES (?, ?)",
      [username, hashedPassword],
      (err) => {
        if (err) {
          console.log(err);
          return res.send("Error registering user");
        }

        return res.redirect('/login.html');
      }
    );

  } catch (err) {
    console.log(err);
    return res.send("Server error");
  }
});


/* ---------------- LOGIN ---------------- */
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, results) => {

      if (err) {
        console.log(err);
        return res.send("Database error");
      }

      if (results.length === 0) {
        return res.send("User not found");
      }

      const user = results[0];

      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.send("Wrong password");
      }

      // SESSION STORE
      req.session.user = {
        id: user.id,
        username: user.username
      };

      console.log("LOGIN SUCCESS");

      return res.redirect('/dashboard');
    }
  );
});


/* ---------------- DASHBOARD ---------------- */
router.get('/dashboard', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login.html');
  }

  res.send(`
    <h1>Welcome ${req.session.user.username}</h1>
    <a href="/logout">Logout</a>
  `);
});


/* ---------------- LOGOUT ---------------- */
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login.html');
  });
});

module.exports = router;