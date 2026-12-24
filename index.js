import express from "express";
import dotenv from "dotenv";
import mysql from "mysql2/promise";
import path from "path";
import { existsSync } from "fs";
import { fileURLToPath } from "url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config();


console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.get("/", async (_req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT title, description FROM blogs"
        );
        // const rows = [
        //     { title: "Blog Post 1", content: "This is the content of blog post 1.", createdAt: "2023-08-01" },
        //     { title: "Blog Post 2", content: "This is the content of blog post 2.", createdAt: "2023-08-02" },
        //     { title: "Blog Post 3", content: "This is the content of blog post 3.", createdAt: null }
        // ];

        res.render("index", { blogs: rows }, (error, html) => {
            if (error) {
                console.error("Error rendering index view:", error);

                const fallbackHtml = `
                    <!doctype html>
                    <html lang="en">
                    <head><meta charset="utf-8"><title>Blog</title></head>
                    <body>
                        <h1>Blog</h1>
                        ${rows.map((blog) => `
                            <article>
                                <h2>${blog.title}</h2>
                                <p>${blog.content}</p>
                                ${blog.createdAt ? `<small>${blog.createdAt}</small>` : ""}
                            </article>
                        `).join("")}
                    </body>
                    </html>
                `;

                res.status(200).send(fallbackHtml);
                return;
            }

            res.send(html);
        });

    } catch (error) {
        console.error("Error fetching blogs:", error);
        res.status(500).send("Error fetching blogs");
    }
});

app.listen(3000, "0.0.0.0", () => {
    console.log("Server is running on port 3000");
});