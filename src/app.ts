import express, { type Express, type Request, type Response } from "express";

const app: Express = express();

app.use(express.json());
app.get("/project", (req: Request, res: Response) => {
  res.send("Welcome to the Project-Centric File Processing Backend routes");
});

export default app;
