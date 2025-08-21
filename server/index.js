/* eslint-disable */
import dotenv from 'dotenv';
import cors from 'cors';
import bodyParser from 'body-parser';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import express from 'express';
import { connectDatabase, connectCloudinary } from './src/configs/index.js';
import routes from './src/routes/index.js';
import './src/libs/services/autuResetView.js';

dotenv.config();

const app = express();

const PORT = process.env.PORT || 9999;
const NODE_ENV = process.env.NODE_ENV || 'development';

app.use(
  cors({
    origin: 'http://localhost:5173',
  }),
);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());

if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

connectDatabase();
connectCloudinary();

app.get('/', async (req, res) => {
  try {
    res.send({ message: 'Welcome World!!' });
  } catch (error) {
    res.send({ error: error.message });
  }
});

app.use('/api', routes());
app.listen(PORT, '0.0.0.0', () => {
  console.log('***********************************************');
  console.log(`Server running in ${NODE_ENV} mode on port ${PORT}`);
  console.log('***********************************************');
  console.log(`http://127.0.0.1:${PORT}`);
  console.log('***********************************************');
});
