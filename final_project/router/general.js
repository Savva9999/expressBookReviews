const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require("axios");
const BASE_URL = "http://localhost:5000";

async function getAllBooks() {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
}

async function getBooksByISBN(isbn) {
  const response = await axios.get(
    `${BASE_URL}/isbn/${encodeURIComponent(isbn)}`
  );
  return response.data;
}

async function getBooksByAuthor(author) {
  const response = await axios.get(
    `${BASE_URL}/author/${encodeURIComponent(author)}`
  );
  return response.data;
}

async function getBooksByTitle(title) {
  const response = await axios.get(
    `${BASE_URL}/title/${encodeURIComponent(title)}`
  );
  return response.data;
}

public_users.post("/register", (req,res) => {
  const { username, password } = req.body;
  
  if(!username || !password) {
    return res.status(400).json({ message: "Username and password required" });
  }
  
  if(isValid(username)) {
    return res.status(409).json({ message: "User already exist" });
  }

  users.push({ username, password });

  return res.status(200).json({
    message: "User successfully registered"
  });
});

public_users.get('/',function (req, res) {
  return res.status(200).json(books);
});


public_users.get('/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;

  if (books[isbn]) {
    return res.status(200).json(books[isbn]);
  }

  return res.status(404).json({ message: "Book not found" });
});
  

public_users.get('/author/:author',function (req, res) {
  const author = req.params.author.toLowerCase();
  const result = Object.values(books).filter(book =>
    book.author.toLowerCase() === author
  );

  if (result.length > 0) {
    return res.status(200).json(result);
  }

  return res.status(404).json({ message: "Books by author not found" });
});

public_users.get('/title/:title',function (req, res) {
  const title = req.params.title.toLowerCase();
  const result = Object.values(books).filter(book =>
    book.title.toLowerCase() === title
  );

  if (result.length > 0) {
    return res.status(200).json(result);
  }

  return res.status(404).json({ message: "Book not found" });
});

public_users.get('/review/:isbn',function (req, res) {
   const isbn = req.params.isbn;

  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }

  return res.status(404).json({ message: "Book not found" });
});

module.exports.general = public_users;
module.exports = {
  getAllBooks,
  getBooksByISBN,
  getBooksByAuthor,
  getBooksByTitle
};