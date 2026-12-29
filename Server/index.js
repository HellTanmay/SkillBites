import { verifyToken } from "./Middleware/authMid.js";
import Course from "./Models/Course.js";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { ErrorHandler } from "./Middleware/errorHandler.js";
import cookieParser from "cookie-parser";

//Routes
import UserRoutes from './Routes/UserRoute.js'
import courseRoutes from './Routes/CourseRoute.js'
import courseContentRoutes from './Routes/CourseContentRoute.js'
import quizRoutes from './Routes/QuizRoute.js'
import paymentRoute from './Routes/PaymentRoute.js'
import miscRoutes from './Routes/MiscRoutes.js'

const app = express();

config({ path: "./.env" });


if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
const origins = (process.env.FRONTEND_ORIGINS || "https://skillbites.netlify.app,https://skillbites-frontend.onrender.com")
  .split(",").map(value => value.trim()).filter(Boolean);
if (process.env.NODE_ENV !== "production") origins.push("http://localhost:3000", "http://localhost:5173");
app.use(cookieParser());
app.use(cors({ origin: origins, credentials: true }));
// Cross-origin scripts cannot send this header without a successful CORS preflight.
app.use((req, res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("X-SkillBites") !== "1") {
    return res.status(403).json({ success: false, message: "Request header required" });
  }
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: false }));



const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.get("/pdf/:name", verifyToken, async (req, res) => {
  const { name } = req.params;
  if (!/^[a-z0-9_.-]+[.]pdf$/i.test(name)) return res.sendStatus(404);
  const file = { $in: ["pdf/" + name, "pdf" + String.fromCharCode(92) + name] };
  const { role, id } = req.user;
  const filter = role === "Instructor"
    ? { author: id, $or: [{ "assignments.file": file }, { "assignments.submit.file": file }] }
    : { "enrolled.student": id, $or: [{ "assignments.file": file },
        { "assignments.submit": { $elemMatch: { student: id, file } } }] };
  if (!await Course.exists(filter)) return res.sendStatus(403);
  res.set("X-Content-Type-Options", "nosniff");
  res.sendFile(name, { root: path.join(__dirname, "pdf") });
});

const frontendBuild = path.resolve(__dirname, '../classroom-project/build');
app.use(express.static(frontendBuild));



mongoose.connect(process.env.MONGO_URL )
  .then(() => {
    console.log("Connection successful");
  })
  .catch((error) => {
    console.log(error);
  });

 
app.use(UserRoutes)
app.use(courseRoutes)
app.use(courseContentRoutes)
app.use(quizRoutes)
app.use(paymentRoute)
app.use(miscRoutes)

app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(frontendBuild, 'index.html'));
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
app.use(ErrorHandler);


