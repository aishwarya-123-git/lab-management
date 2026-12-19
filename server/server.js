import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();

app.use(cors());
app.use(express.json());

const dbPath = "./labs_db.json";

// INITIALIZE DATABASE
if (!fs.existsSync(dbPath)) {
  const initData = {
    users: [
      { userId: 1, username: "admin", password: "admin123", role: "admin" },
      { userId: 2, username: "user", password: "user123", role: "user" },
    ],

    labs: [
      {
        labId: 1,
        name: "Computer Lab A",
        location: "1st Floor",
        slots: ["9-11", "2-4"],
      },
      {
        labId: 2,
        name: "Computer Lab B",
        location: "2nd Floor",
        slots: ["10-12", "3-5"],
      },
      {
        labId: 3,
        name: "AI Research Lab",
        location: "3rd Floor",
        slots: ["9-12", "1-3"],
      },
      {
        labId: 4,
        name: "Networking Lab",
        location: "Ground Floor",
        slots: ["11-1", "4-6"],
      },
      {
        labId: 5,
        name: "Software Dev Lab",
        location: "Lab Block",
        slots: ["8-10", "2-5"],
      },
    ],

    bookings: [],
  };

  fs.writeFileSync(dbPath, JSON.stringify(initData, null, 2));
}

// DATABASE FUNCTIONS
const readDB = () => JSON.parse(fs.readFileSync(dbPath, "utf8"));

const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

// HOME ROUTE
app.get("/", (req, res) => {
  res.send("Lab Management System Backend Running 🚀");
});

// LOGIN API
app.post("/login", (req, res) => {
  const { username, password, role } = req.body;

  const db = readDB();

  const found = db.users.find(
    (u) =>
      u.username === username && u.password === password && u.role === role,
  );

  if (!found) {
    return res.status(401).json({
      message: "Login failed ❌",
    });
  }

  res.json({
    message: "Login success ✅",
    userId: found.userId,
    username: found.username,
    role: found.role,
  });
});

// GET ALL LABS
app.get("/labs", (req, res) => {
  const db = readDB();
  res.json(db.labs);
});

// ADD NEW LAB (ADMIN)
app.post("/labs/add", (req, res) => {
  const { role } = req.headers;

  if (role !== "admin") {
    return res.status(403).json({
      message: "Access denied ❌",
    });
  }

  const { name, location, slots } = req.body;

  if (!name || !location || !Array.isArray(slots) || slots.length === 0) {
    return res.status(400).json({
      message: "Please provide valid laboratory details",
    });
  }

  const db = readDB();

  const newLab = {
    labId: db.labs.length
      ? Math.max(...db.labs.map((lab) => lab.labId)) + 1
      : 1,
    name,
    location,
    slots,
  };

  db.labs.push(newLab);
  writeDB(db);

  res.status(201).json({
    message: "Lab added successfully ✅",
    lab: newLab,
  });
});

// BOOK LABORATORY (USER)
app.post("/labs/book", (req, res) => {
  try {
    const { userId, labId, slot, bookingDate } = req.body;

    if (!userId || !labId || !slot || !bookingDate) {
      return res.status(400).json({
        message: "Please provide all booking details.",
      });
    }

    // VALIDATE DATE FORMAT
    if (
      typeof bookingDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)
    ) {
      return res.status(400).json({
        message: "Invalid booking date.",
      });
    }

    // TIMEZONE-SAFE DATE VALIDATION
    const [year, month, day] = bookingDate.split("-").map(Number);

    const selectedDate = new Date(Date.UTC(year, month - 1, day));

    if (
      selectedDate.getUTCFullYear() !== year ||
      selectedDate.getUTCMonth() !== month - 1 ||
      selectedDate.getUTCDate() !== day
    ) {
      return res.status(400).json({
        message: "Invalid booking date.",
      });
    }

    const db = readDB();

    // CHECK USER
    const user = db.users.find(
      (u) => u.userId === Number(userId) && u.role === "user",
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // CHECK LAB
    const lab = db.labs.find((l) => l.labId === Number(labId));

    if (!lab || !lab.slots.includes(slot)) {
      return res.status(404).json({
        message: "Laboratory or time slot not found.",
      });
    }

    // CHECK EXISTING BOOKING
    const alreadyBooked = db.bookings.some(
      (b) =>
        Number(b.labId) === Number(labId) &&
        b.slot === slot &&
        b.bookingDate === bookingDate &&
        b.status === "Confirmed",
    );

    if (alreadyBooked) {
      return res.status(409).json({
        message: "This time slot is already booked for the selected date.",
      });
    }

    // CREATE BOOKING
    const newBooking = {
      bookingId: db.bookings.length
        ? Math.max(...db.bookings.map((b) => b.bookingId)) + 1
        : 1,

      userId: user.userId,
      username: user.username,
      labId: lab.labId,
      labName: lab.name,
      location: lab.location,
      slot,
      bookingDate,
      status: "Confirmed",
    };

    db.bookings.push(newBooking);
    writeDB(db);

    res.status(201).json({
      message: "Laboratory booked successfully!",
      booking: newBooking,
    });
  } catch (error) {
    res.status(500).json({
      message: "Booking failed.",
      error: error.message,
    });
  }
});

// VIEW USER BOOKING HISTORY
app.get("/history/:userId", (req, res) => {
  const db = readDB();

  const bookings = db.bookings.filter(
    (b) => b.userId === Number(req.params.userId),
  );

  res.json(bookings);
});

// VIEW ALL BOOKINGS
app.get("/bookings", (req, res) => {
  const db = readDB();
  res.json(db.bookings);
});

// CANCEL BOOKING
app.delete("/bookings/:bookingId", (req, res) => {
  const bookingId = Number(req.params.bookingId);

  const db = readDB();

  const booking = db.bookings.find((b) => b.bookingId === bookingId);

  if (!booking) {
    return res.status(404).json({
      message: "Booking not found",
    });
  }

  booking.status = "Cancelled";

  writeDB(db);

  res.json({
    message: "Booking cancelled successfully ✅",
  });
});

// START SERVER
app.listen(3000, () => {
  console.log("Server running on 3000 🚀");
});
