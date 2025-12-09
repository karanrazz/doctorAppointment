const http = require("http");
const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");

const dbConfig = {
  host: "localhost",
  user: "root",
  password: "karan847211",
};

const db = mysql.createConnection(dbConfig);

// Ensure connection + database + table (once)
db.connect((err) => {
  if (err) { console.error("MySQL connect error:", err); process.exit(1); }
  console.log("✅ MySQL Connected");
  db.query("CREATE DATABASE IF NOT EXISTS doctor_db", (e) => {
    if (e) { console.error("Create database error:", e); process.exit(1); }
    console.log("🗄️  Database ready");
    db.changeUser({ database: "doctor_db" }, (err) => {
      if (err) { console.error("Switch database error:", err); process.exit(1); }
      const create = `
        CREATE TABLE IF NOT EXISTS appointments (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          email VARCHAR(100) NOT NULL,
          phone VARCHAR(20) NOT NULL,
          date DATE NOT NULL,
          time TIME NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`;
      db.query(create, (e) => {
        if (e) { console.error("Create table error:", e); process.exit(1); }
        console.log("🛠️  appointments table ready");
      });
    });
  });
});

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(200, cors); return res.end();
  }

  // Serve static files
  if (req.url === "/" || req.url === "/index.html") {
    fs.readFile(path.join(__dirname, "index.html"), (err, data) => {
      if (err) { res.writeHead(404); res.end("Not Found"); return; }
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    });
    return;
  }
  if (req.url === "/style.css") {
    fs.readFile(path.join(__dirname, "style.css"), (err, data) => {
      if (err) { res.writeHead(404); res.end("Not Found"); return; }
      res.writeHead(200, { "Content-Type": "text/css" });
      res.end(data);
    });
    return;
  }
  if (req.url === "/script.js") {
    fs.readFile(path.join(__dirname, "script.js"), (err, data) => {
      if (err) { res.writeHead(404); res.end("Not Found"); return; }
      res.writeHead(200, { "Content-Type": "application/javascript" });
      res.end(data);
    });
    return;
  }

  // Create
  if (req.url === "/appointment" && req.method === "POST") {
    readJSON(req, (data) => {
      const sql = `INSERT INTO appointments (name,email,phone,date,time)
                   VALUES (?,?,?,?,?)`;
      db.query(sql, [data.name, data.email, data.phone, data.date, data.time], (err) => {
        if (err) return fail(res, err);
        ok(res, "✅ Appointment Booked Successfully!");
      });
    });
    return;
  }

  // List
  if (req.url === "/appointments" && req.method === "GET") {
    db.query("SELECT id,name,email,phone,DATE_FORMAT(date,'%Y-%m-%d') as date, TIME_FORMAT(time,'%H:%i') as time FROM appointments ORDER BY id DESC",
      (err, rows) => {
        if (err) return fail(res, err);
        res.writeHead(200, { "Content-Type": "application/json", ...cors });
        res.end(JSON.stringify(rows));
      });
    return;
  }

  // Update (edit)
  if (req.url === "/appointment/update" && req.method === "POST") {
    readJSON(req, (data) => {
      const sql = `UPDATE appointments
                   SET name=?, email=?, phone=?, date=?, time=?
                   WHERE id=?`;
      db.query(sql, [data.name, data.email, data.phone, data.date, data.time, data.id], (err) => {
        if (err) return fail(res, err);
        ok(res, "✅ Updated");
      });
    });
    return;
  }

  // Delete
  if (req.url === "/appointment/delete" && req.method === "POST") {
    readJSON(req, (data) => {
      db.query("DELETE FROM appointments WHERE id=?", [data.id], (err) => {
        if (err) return fail(res, err);
        ok(res, "🗑️ Deleted");
      });
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not Found");
});

function readJSON(req, cb) {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    try { cb(JSON.parse(body || "{}")); }
    catch { cb({}); }
  });
}
function ok(res, text) {
  res.writeHead(200, { "Content-Type": "text/plain", ...cors });
  res.end(text);
}
function fail(res, err) {
  console.error(err);
  res.writeHead(500, { "Content-Type": "text/plain", ...cors });
  res.end("❌ Database Error");
}

server.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));
