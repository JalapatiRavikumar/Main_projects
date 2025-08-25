// backend/controllers/favoriteController.js

const db = require('../config/database');

exports.getFavorites = async (req, res) => {
    const { email } = req.params;
    if (!email) {
        return res.status(400).json({ message: 'User email is required.' });
    }
    try {
        const [users] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }
        const userId = users[0].id;
        const [favorites] = await db.query('SELECT recipe_id FROM favorites WHERE user_id = ?', [userId]);
        res.json(favorites.map(fav => fav.recipe_id));
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ message: 'An error occurred on the server.' });
    }
};

exports.addFavorite = async (req, res) => {
    const { email, recipeId } = req.body;
    if (!email || !recipeId) {
        return res.status(400).json({ message: 'Email and Recipe ID are required.' });
    }
    try {
        const [users] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }
        const userId = users[0].id;
        await db.query('INSERT INTO favorites (user_id, recipe_id) VALUES (?, ?)', [userId, recipeId]);
        res.status(201).json({ message: 'Recipe added to favorites.' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(200).json({ message: 'Recipe is already in favorites.' });
        }
        console.error('Database Error:', error);
        res.status(500).json({ message: 'An error occurred on the server.' });
    }
};

exports.removeFavorite = async (req, res) => {
    const { email, recipeId } = req.body;
    if (!email || !recipeId) {
        return res.status(400).json({ message: 'Email and Recipe ID are required.' });
    }
    try {
        const [users] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }
        const userId = users[0].id;
        await db.query('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
        res.status(200).json({ message: 'Recipe removed from favorites.' });
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ message: 'An error occurred on the server.' });
    }
};
