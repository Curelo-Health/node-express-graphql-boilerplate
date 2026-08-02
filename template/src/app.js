import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import routes from './routes/index.js';
import mountGraphQL from './graphql/index.js';
import { errorConverter, errorHandler } from './middlewares/errorHandler.js';
import ApiError from './utils/ApiError.js';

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

export { app, mountGraphQL };
