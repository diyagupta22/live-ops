const express = require('express');
const tickets = require('../data/tickets');

const router = express.Router();

/** GET /tickets — return all tickets from the in-memory store. */
router.get('/', (req, res) => {
  res.json(tickets);
});

module.exports = router;
