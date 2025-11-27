// seedStudents.js
require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student'); // ✅ use Student, not Photo

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Sample student data
const names = [
  "Alice Johnson", "Brian Smith", "Carla Davis", "Daniel Lee", "Eva Martin",
  "Frank Thompson", "Grace Williams", "Henry Brown", "Isla Wilson", "Jack Taylor"
];

const courses = [
  "Computer Science", "Electrical Engineering", "Mechanical Engineering", "Business Administration",
  "Psychology", "Biology", "Mathematics", "Physics", "Art History", "Economics"
];

// Generate random age between 18 and 30
const getRandomAge = () => Math.floor(Math.random() * 13) + 18;

// Generate placeholder photo URL
const generatePhotoUrl = (name) => {
  return `https://via.placeholder.com/300x300.png?text=${encodeURIComponent(name)}`;
}

// Prepare student objects
const sampleStudents = names.map((name, i) => ({
  name,
  age: getRandomAge(),
  course: courses[i],
  photoUrl: generatePhotoUrl(name),
  createdAt: new Date()
}));

// Insert into MongoDB
Student.insertMany(sampleStudents)
  .then(() => {
    console.log('Sample students added!');
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Error inserting students:', err);
    mongoose.connection.close();
  });
