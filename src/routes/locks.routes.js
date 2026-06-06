const express = require('express');
const { getLockStatus } = require('../services/ticketLocks');

const router = express.Router();

/** GET /locks — return all current locks as a JSON array. */
router.get('/', (req, res) => {
  res.json(getLockStatus());
});

module.exports = router;
