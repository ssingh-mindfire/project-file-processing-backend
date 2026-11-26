import express, { type Express, type Request, type Response } from 'express';
import projectRoutes from './routes/project-routes.js';
import { notFoundMiddleware } from './middleware/notFound-middleware.js';
import { errorMiddleWare } from './middleware/error-middleware.js';

const app: Express = express();

app.use(express.json());

app.get('/test', (req: Request, res: Response) => {
  res.send("Welcome to the 'Project-Centric File Processing Backend' routes");
});

app.use('/api/projects', projectRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleWare);

export default app;
