import dotenv from 'dotenv'
dotenv.config()
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js'
import uploadRoutes from './routes/uploadRoutes.js'
import emailRoutes from './routes/emailRoutes.js'
export const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}))

app.use(express.json())

// test backend api
app.get('/', (req, res) => {
    res.status(200).json({msg: "Hello World"});
})

// routes
app.use('/auth', authRoutes);
app.use('/upload', uploadRoutes);
app.use('/email', emailRoutes);