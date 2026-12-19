import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

const dbPath = "./labs_db.json";
if (!fs.existsSync(dbPath))
  fs.writeFileSync(dbPath, JSON.stringify({ labs: [], bookings: [] }, null, 2));

const readDB = () => JSON.parse(fs.readFileSync(dbPath));
const writeDB = (data) =>
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// Auth middleware
const auth = (role) => (req, res, next) => {
  const { role: userRole } = req.headers;
  if (userRole !== role)
    return res.status(403).json({ message: "Access denied ❌" });
  next();
};

// Login API
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "admin123")
    return res.json({ message: "Login success ✅", userId: 1, role: "admin" });
  if (username === "user" && password === "user123")
    return res.json({ message: "Login success ✅", userId: 2, role: "user" });
  res.status(401).json({ message: "Invalid credentials ❌" });
});

// ➕ ADD LAB API for Admin Dashboard
app.post("/labs/add", auth("admin"), (req, res) => {
  const { name, location, slots } = req.body;
  const db = readDB();

  if (!name || !location || !slots)
    return res.status(400).json({ message: "All fields required ❌" });

  const newLab = {
    id: db.labs.length + 1,
    name,
    location,
    slots,
  };

  db.labs.push(newLab);
  writeDB(db);

  res.json({ message: "Lab added ✅", lab: newLab });
});

// Get all labs
app.get("/labs", (req, res) => res.json(readDB().labs));

// Book lab
app.post("/book", (req, res) => {
  const { userId, labId, slot } = req.body;
  const db = readDB();
  if (db.bookings.find((b) => b.labId === labId && b.slot === slot))
    return res.status(400).json({ message: "Slot already booked ❌" });

  db.bookings.push({ userId, labId, slot, date: new Date().toISOString() });
  writeDB(db);
  res.json({ message: "Booking success ✅" });
});

// Delete lab (Admin only)
app.delete("/labs/delete/:labId", auth("admin"), (req, res) => {
  const labId = Number(req.params.labId);
  const db = readDB();
  const i = db.labs.findIndex((l) => l.id === labId);
  if (i === -1) return res.status(404).json({ message: "Lab not found ❌" });

  db.labs.splice(i, 1);
  writeDB(db);
  res.json({ message: "Lab deleted ✅" });
});

// Start server
app.listen(3000, () => console.log("Server started on 3000 🚀"));
