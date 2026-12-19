const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(express.json());
app.use(cors());

const DB_FILE = "db.json";

// initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
  const initialData = {
    users: [
      { userId: 1, username: "admin", password: "admin123", role: "admin" },
      { userId: 2, username: "user", password: "user123", role: "user" }
    ],
    labs: [
      { labId: 1, name: "CS Lab 1", location: "1st Floor", slots: ["9-11", "2-4"] },
      { labId: 2, name: "CS Lab 2", location: "2nd Floor", slots: ["10-12", "1-3"] },
      { labId: 3, name: "AI Lab", location: "3rd Floor", slots: ["11-1", "3-5"] },
      { labId: 4, name: "Network Lab", location: "4th Floor", slots: ["8-10", "4-6"] },
      { labId: 5, name: "Software Lab", location: "Ground Floor", slots: ["9-10", "5-7"] }
    ]
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
}

const readDB = () => JSON.parse(fs.readFileSync(DB_FILE));
const writeDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// LOGIN ROUTE
app.post("/login", (req, res) => {
  const { username, password, role } = req.body;
  const db = readDB();

  const validUser = db.users.find(
    (u) => u.username === username && u.password === password && u.role === role
  );

  if (validUser) {
    return res.json({ message: "Login success ✅", user: validUser });
  } else {
    return res.status(401).json({ message: "Login failed ❌" });
  }
});

// GET LABS
app.get("/labs", (req, res) => {
  const db = readDB();
  res.json(db.labs);
});

// ADD LAB (Admin Only)
app.post("/labs/add", (req, res) => {
  const role = req.headers.role;
  if (role !== "admin") {
    return res.status(403).json({ message: "Only Admin allowed ❌" });
  }

  const db = readDB();
  const { name, location, slots } = req.body;

  const newLab = { labId: db.labs.length + 1, name, location, slots };
  db.labs.push(newLab);
  writeDB(db);

  res.json({ message: "Lab added ✅", lab: newLab });
});

// start server
app.listen(3000, () => console.log("Backend Server Running on 3000 🚀"));
