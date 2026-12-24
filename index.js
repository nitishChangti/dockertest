import express from "express";
import dotenv from "dotenv";
import mysql from "mysql2";
const app = express();

dotenv.config();


app.set("view engine", "ejs");

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// pool.getConnection((err, connection) => {
//     if (err) {
//         console.error("Error connecting to the database:", err);
//     } else {
//         console.log("Connected to the database");
//         connection.release();
//     }
// })




app.get("/", async (req, res) => {
    try{
        const [rows]=await pool.query("SELECT title, description FROM blogs");
        res.render("index", { blogs: rows });
    } catch (error) {
        console.error("Error fetching blogs:", error);
        res.status(500).send("Error fetching blogs");
    }
})


app.listen(3000, () => {
    console.log("Server is running on port 3000");
});


