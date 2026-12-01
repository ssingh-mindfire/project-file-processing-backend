import express, { type Express, type Request, type Response } from 'express';
import projectRoutes from './routes/project-routes.js';
import { notFoundMiddleware } from './middleware/notFound-middleware.js';
import { errorMiddleWare } from './middleware/error-middleware.js';
import { swaggerUi, getswaggerDocument } from './config/swagger.js';

const app: Express = express();

const swaggerDocument = await getswaggerDocument();

app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/test', (req: Request, res: Response) => {
  res.send("Welcome to the 'Project-Centric File Processing Backend' routes");
});

app.use('/api/projects', projectRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleWare);

export default app;
