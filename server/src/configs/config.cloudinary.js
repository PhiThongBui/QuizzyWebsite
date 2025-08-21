/* eslint-disable */
import cloudinary from 'cloudinary';
import dotenv from 'dotenv';
dotenv.config();

const connectCloudinary = async () => {
  try {
    await cloudinary.v2.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    console.log('Cloudinary connected successfully');
  } catch (error) {
    console.error('Cloudinary connection failed: ', error);
    process.exit(1);
  }
};

export default connectCloudinary;
