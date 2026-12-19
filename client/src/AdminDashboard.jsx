import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

// ---- JSON DB setup ----
const dbPath = "./labs_db.json";
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify({ labs: [], bookings: [] }, null, 2));
}
const readDB = () => JSON.parse(fs.readFileSync(dbPath));
const writeDB = (data) =>
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// ---- Auth middleware ----
const auth = (role) => (req, res, next) => {
  const userRole = req.headers.role;
  if (userRole !== role) {
    return res.status(403).json({ message: "Access denied ❌" });
  }
  next();
};

// ---- Login API (unchanged) ----
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "admin123")
    return res.json({ message: "Login success ✅", userId: 1, role: "admin" });
  if (username === "user" && password === "user123")
    return res.json({ message: "Login success ✅", userId: 2, role: "user" });

  res.status(401).json({ message: "Invalid credentials ❌" });
});

// ---- Add Lab (Only Admin can add labs) ----
app.post("/labs/add", auth("admin"), (req, res) => {
  const { name, location, slots } = req.body;
  const db = readDB();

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

// ---- Get Labs ----
app.get("/labs", (req, res) => {
  const db = readDB();
  res.json(db.labs);
});

// ---- Get Available Slots ----
app.get("/labs/slots/:labId", (req, res) => {
  const labId = Number(req.params.labId);
  const db = readDB();

  const lab = db.labs.find((l) => l.id === labId);
  if (!lab) return res.status(404).json({ message: "Lab not found ❌" });

  const bookedSlots = db.bookings
    .filter((b) => b.labId === labId)
    .map((b) => b.slot);

  const available = lab.slots.filter((slot) => !bookedSlots.includes(slot));

  res.json({ labId, slots: available });
});

// ---- Book Lab ----
app.post("/book", (req, res) => {
  const { userId, labId, slot } = req.body;
  const db = readDB();

  if (db.bookings.find((b) => b.labId === labId && b.slot === slot)) {
    return res.status(400).json({ message: "Slot already booked ❌" });
  }

  db.bookings.push({
    userId,
    labId,
    slot,
    date: new Date().toISOString(),
  });

  writeDB(db);
  res.json({ message: "Booking success ✅" });
});

// ---- Admin delete labs ----
app.delete("/labs/delete/:labId", auth("admin"), (req, res) => {
  const labId = Number(req.params.labId);
  const db = readDB();

  const index = db.labs.findIndex((l) => l.id === labId);
  if (index === -1)
    return res.status(404).json({ message: "Lab not found ❌" });

  db.labs.splice(index, 1);
  writeDB(db);

  res.json({ message: "Lab deleted ✅" });
});

// ---- Start Server ----
app.listen(3000, () => {
  console.log("Server started on 3000 🚀");
});
