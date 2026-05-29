const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const authRoutes = require('./auth');
const open = (...args) => import('open').then(m => m.default(...args));

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(session({
  secret: 'secret-key',
  resave: false,
  saveUninitialized: false
}));

app.use('/', authRoutes);

app.listen(3000, () => {
  console.log("Server running on port 3000");
  open('http://localhost:3000/register.html');
});