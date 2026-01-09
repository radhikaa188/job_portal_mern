import express from "express";
import cors from "cors"
import { notFound, errorHandler} from "./middlewares/error.middleware.js";
import authRoutes from './routes/auth.routes.js';

const app = express();

// Global middlewares
app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
  }));

// Request logging middleware (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

//routes
app.use('/api/auth', authRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running 🚀' });
});

// test route
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

//Error middlewares
app.use(errorHandler);
app.use(notFound);

export default app;
