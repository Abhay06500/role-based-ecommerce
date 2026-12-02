require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const connectDB = require('../config/db');

const seed = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Product.deleteMany({});

    const adminHash = await User.hashPassword('Admin@123');
    const salesHash = await User.hashPassword('Sales@123');
    const userHash = await User.hashPassword('User@123');

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      passwordHash: adminHash,
      role: 'admin',
    });

    const sales = await User.create({
      name: 'Sales Person',
      email: 'sales@example.com',
      passwordHash: salesHash,
      role: 'sales',
    });

    const user = await User.create({
      name: 'Regular User',
      email: 'user@example.com',
      passwordHash: userHash,
      role: 'user',
    });

    const products = [
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'Premium noise-cancelling wireless headphones with 30-hour battery life and deep bass.',
        price: 2499,
        category: 'Electronics',
        stock: 50,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
        seller: sales._id,
      },
      {
        name: 'Classic Cotton T-Shirt',
        description: 'Soft 100% cotton t-shirt available in multiple colors. Perfect everyday wear.',
        price: 599,
        category: 'Clothing',
        stock: 100,
        imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
        seller: sales._id,
      },
      {
        name: 'The Psychology of Money',
        description: 'Timeless lessons on wealth, greed, and happiness by Morgan Housel.',
        price: 399,
        category: 'Books',
        stock: 75,
        imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
        seller: admin._id,
      },
      {
        name: 'Ceramic Coffee Mug Set',
        description: 'Set of 4 elegant ceramic mugs. Microwave and dishwasher safe.',
        price: 899,
        category: 'Home',
        stock: 40,
        imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
        seller: sales._id,
      },
      {
        name: 'Yoga Mat Premium',
        description: 'Extra thick non-slip yoga mat with carrying strap. Ideal for home workouts.',
        price: 1299,
        category: 'Sports',
        stock: 30,
        imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
        seller: admin._id,
      },
      {
        name: 'Organic Face Serum',
        description: 'Natural vitamin C serum for glowing skin. Dermatologically tested.',
        price: 799,
        category: 'Beauty',
        stock: 60,
        imageUrl: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b17?w=400',
        seller: sales._id,
      },
    ];

    await Product.insertMany(products);

    console.log('Seed completed successfully!');
    console.log('Test credentials:');
    console.log('  Admin:  admin@example.com / Admin@123');
    console.log('  Sales:  sales@example.com / Sales@123');
    console.log('  User:   user@example.com  / User@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
