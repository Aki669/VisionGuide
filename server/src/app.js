import express from 'express';
import { logger, notFound, errorHandler } from './middleware/common.js';
import { authRouter } from './routes/auth.js';
import { placesRouter } from './routes/places.js';
import { stopsRouter } from './routes/stops.js';
import { hazardsRouter } from './routes/hazards.js';
import { routeRouter } from './routes/route.js';

export const app = express();

app.use(express.json());
app.use(logger);

app.use('/api/auth', authRouter);
app.use('/api/places', placesRouter);
app.use('/api/stops', stopsRouter);
app.use('/api/hazards', hazardsRouter);
app.use('/api/route', routeRouter);

app.use(notFound);
app.use(errorHandler);
