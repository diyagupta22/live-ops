const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Live Ops Helpdesk Backend Running' });
});

module.exports = router;
