// backend/controllers/userController.js

const db = require('../config/database');

exports.loginOrRegister = async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ message: 'Email is required.' });
    }
    try {
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length > 0) {
            res.status(200).json({ message: 'Login successful.', user: users[0] });
        } else {
            const newUser = { email };
            const [result] = await db.query('INSERT INTO users SET ?', [newUser]);
            const [newUserRecord] = await db.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
            res.status(201).json({ message: 'User registered successfully.', user: newUserRecord[0] });
        }
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ message: 'An error occurred on the server.' });
    }
};

exports.getProfile = async (req, res) => {
    const { email } = req.params;
    try {
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length > 0) {
            res.json(users[0]);
        } else {
            res.status(404).json({ message: 'User not found.' });
        }
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ message: 'An error occurred on the server.' });
    }
};

exports.updateProfile = async (req, res) => {
    const { email, skill_level, dietary_preferences, allergies, fav_ingredients, avoid_ingredients } = req.body;
    if (!email) {
        return res.status(400).json({ message: 'Email is required to update a profile.' });
    }
    try {
        const profileData = { skill_level, dietary_preferences, allergies, fav_ingredients, avoid_ingredients };
        const [result] = await db.query('UPDATE users SET ? WHERE email = ?', [profileData, email]);
        if (result.affectedRows > 0) {
            const [updatedUser] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
            res.json({ message: 'Profile updated successfully.', user: updatedUser[0] });
        } else {
            res.status(404).json({ message: 'User not found.' });
        }
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ message: 'An error occurred on the server.' });
    }
};
