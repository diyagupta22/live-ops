const express = require('express');
const cors = require('cors');
const { expressCorsOptions } = require('./config/cors');
const indexRoutes = require('./routes/index.routes');
const ticketsRoutes = require('./routes/tickets.routes');
const locksRoutes = require('./routes/locks.routes');

const app = express();

app.use(cors(expressCorsOptions));
app.use(express.json());

// REST routes
app.use('/', indexRoutes);
app.use('/tickets', ticketsRoutes);
app.use('/locks', locksRoutes);

module.exports = app;
