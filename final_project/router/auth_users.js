const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];
const SECRET = "bookreview_secret";

const isValid = (username)=>{
  return users.some(user => user.username === username);
}

const authenticatedUser = (username,password)=>{
  return users.some(user => user.username === username && user.password === password);
}

regd_users.post("/login", (req,res) => {
  const { username, password } = req.body;

  if(!username || !password) {
    return res.status(400).json({ message: "Username and password required" });
  }

  if(!authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Invalid username or password" });
  }

  const token = jwt.sign({ username }, SECRET, { expiresIn: "1h" });

  return res.status(200).json({
    message: "Login successful", token
  });
});

regd_users.put("/auth/review/:isbn", (req, res) => {
  const username = req.user?.username;
  const isbn = req.params.isbn;
  const review = req.body.review;

  if(!username) {
    return res.status(401).json({ message:"User not authenticated" });
  }

  if(!books[isbn]) {
    return res.status(404).json({ message:"Book not found" });
  }

  if(!review) {
    return res.status(400).json({ message:"Review is required" });
  }
  
  if(!books[isbn].review) {
    books[isbn].review = {};
  }

  books[isbn].review[username] = review;

  return res.status(200).json({
    message: "Review added/updated successfully", review: books[isbn].review
  })

});

module.exports.authenticated = regd_users;
module.exports.authenticatedUser = authenticatedUser;
module.exports.isValid = isValid;
module.exports.users = users;
module.exports.SECRET = SECRET;
