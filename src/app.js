const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const routes = require('./routes');
const mountGraphQL = require('./graphql');
const { errorConverter, errorHandler } = require('./middlewares/errorHandler');
const ApiError = require('./utils/ApiError');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// REST routes
app.use('/api/v1', routes);

// GraphQL is mounted in server.js via mountGraphQL(app) (graphql-yoga) —
// kept separate from REST so each can evolve independently.

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Unknown route -> 404
app.use((req, res, next) => next(new ApiError(404, 'Not Found')));

// Central error handling (must be last)
app.use(errorConverter);
app.use(errorHandler);

module.exports = { app, mountGraphQL };
