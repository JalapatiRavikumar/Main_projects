// backend/server.js

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
require('dotenv').config();

// Import route definitions
const userRoutes = require('./routes/users');
const recipeRoutes = require('./routes/recipes');
const favoriteRoutes = require('./routes/favorites');

const app = express();
const PORT = process.env.PORT || 5000;

async function initializeDatabase() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
    });

    try {
        console.log('Connected to MySQL server.');
        const dbName = process.env.DB_NAME;
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
        console.log(`Database '${dbName}' is ready.`);
        await connection.changeUser({ database: dbName });
        console.log(`Switched to database '${dbName}'.`);

        const usersTableQuery = `
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                email VARCHAR(255) NOT NULL UNIQUE,
                skill_level VARCHAR(50) DEFAULT 'Beginner',
                dietary_preferences TEXT,
                allergies TEXT,
                fav_ingredients TEXT,
                avoid_ingredients TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;
        const reviewsTableQuery = `
            CREATE TABLE IF NOT EXISTS reviews (
                id INT AUTO_INCREMENT PRIMARY KEY,
                recipe_id VARCHAR(255) NOT NULL,
                user_id INT NOT NULL,
                rating INT CHECK (rating >= 1 AND rating <= 5),
                review_text TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `;
        const favoritesTableQuery = `
            CREATE TABLE IF NOT EXISTS favorites (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                recipe_id VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                UNIQUE KEY unique_favorite (user_id, recipe_id)
            );
        `;

        await connection.query(usersTableQuery);
        console.log("Table 'users' is ready.");
        await connection.query(reviewsTableQuery);
        console.log("Table 'reviews' is ready.");
        await connection.query(favoritesTableQuery);
        console.log("Table 'favorites' is ready.");

    } catch (error) {
        console.error('Error during database initialization:', error);
        process.exit(1);
    } finally {
        await connection.end();
        console.log('Database initialization check complete.');
    }
}

app.use(cors());
app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/favorites', favoriteRoutes);

async function startServer() {
    await initializeDatabase();
    app.listen(PORT, () => {
        console.log(`Backend server is running successfully on http://localhost:${PORT}`);
    });
}

startServer();
