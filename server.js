require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Student model
const Student = require('./models/Student');

// Multer setup for file uploads
const uploadDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  }
});
const upload = multer({ storage });

// Middleware
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB error:', err));

// ——— ROUTES ———

// Home — redirect to student gallery
app.get('/', (req, res) => res.redirect('/students'));

// INDEX — list all students
app.get('/students', async (req, res) => {
  const students = await Student.find().sort({ createdAt: -1 });
  res.render('students/index', { students });
});

// NEW — show form to add student
app.get('/students/new', (req, res) => {
  res.render('students/new');
});

// CREATE — add new student
app.post('/students', upload.single('photo'), async (req, res) => {
  try {
    const { name, age, course, photoUrl } = req.body;
    let finalPhotoUrl = photoUrl || '';
    if (req.file) finalPhotoUrl = `/uploads/${req.file.filename}`;

    const student = new Student({ name, age, course, photoUrl: finalPhotoUrl });
    await student.save();
    res.redirect('/students');
  } catch (err) {
    console.error('Error creating student:', err);
    res.status(500).send('Error creating student');
  }
});

// SHOW — view one student
app.get('/students/:id', async (req, res) => {
  const { id } = req.params;
  const student = await Student.findById(id);
  if (!student) return res.status(404).send('Student not found');
  res.render('students/show', { student });
});

// EDIT — show form to edit student
app.get('/students/:id/edit', async (req, res) => {
  const { id } = req.params;
  const student = await Student.findById(id);
  if (!student) return res.status(404).send('Student not found');
  res.render('students/edit', { student });
});

// UPDATE — update student
app.post('/students/:id', upload.single('photo'), async (req, res) => {
  const { id } = req.params;
  const { name, age, course, photoUrl } = req.body;

  let updatedData = { name, age, course };
  if (req.file) updatedData.photoUrl = `/uploads/${req.file.filename}`;
  else if (photoUrl) updatedData.photoUrl = photoUrl;

  await Student.findByIdAndUpdate(id, updatedData);
  res.redirect(`/students/${id}`);
});

// DELETE — remove student
app.post('/students/:id/delete', async (req, res) => {
  const { id } = req.params;
  await Student.findByIdAndDelete(id);
  res.redirect('/students');
});

// 404 fallback
app.use((req, res) => {
  res.status(404).send('<h1>404 – Page not found</h1>');
});

// Start server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
