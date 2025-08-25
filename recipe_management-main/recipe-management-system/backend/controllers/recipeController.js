// backend/controllers/recipeController.js

const db = require('../config/database');
const fetch = require('node-fetch');
require('dotenv').config();

const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;
const API_BASE_URL = 'https://api.spoonacular.com/recipes';

const cache = {};
const cacheDuration = 10 * 60 * 1000; // 10 minutes

exports.searchRecipes = async (req, res) => {
    const { query, cuisine, mealType, ids } = req.query;
    const cacheKey = `search_${ids || `${query}_${cuisine}_${mealType}`}`;
    const cachedData = cache[cacheKey];

    if (cachedData && (Date.now() - cachedData.timestamp < cacheDuration)) {
        console.log(`Serving search results from cache for key: ${cacheKey}`);
        return res.json(cachedData.data);
    }

    let apiUrl;
    if (ids) {
        apiUrl = `${API_BASE_URL}/informationBulk?apiKey=${SPOONACULAR_API_KEY}&ids=${ids}`;
    } else {
        apiUrl = `${API_BASE_URL}/complexSearch?apiKey=${SPOONACULAR_API_KEY}&addRecipeInformation=true&number=20`;
        if (query) apiUrl += `&query=${encodeURIComponent(query)}`;
        if (cuisine) apiUrl += `&cuisine=${cuisine}`;
        if (mealType) apiUrl += `&type=${mealType}`;
    }

    try {
        console.log(`Fetching new search results from API for key: ${cacheKey}`);
        const apiResponse = await fetch(apiUrl);
        const data = await apiResponse.json();
        const responseData = data.results || data;

        cache[cacheKey] = {
            timestamp: Date.now(),
            data: responseData
        };

        res.json(responseData);
    } catch (error) {
        console.error('Spoonacular API Error:', error);
        res.status(500).json({ message: 'Failed to fetch recipes from external API.' });
    }
};

exports.getRecommendations = async (req, res) => {
    const { email } = req.params;
    if (!email) {
        return res.status(400).json({ message: 'User email is required.' });
    }

    const cacheKey = `recs_${email}`;
    const cachedData = cache[cacheKey];

    if (cachedData && (Date.now() - cachedData.timestamp < cacheDuration)) {
        console.log(`Serving recommendations from cache for user: ${email}`);
        return res.json(cachedData.data);
    }

    try {
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }
        const user = users[0];

        let apiUrl = `${API_BASE_URL}/complexSearch?apiKey=${SPOONACULAR_API_KEY}&addRecipeInformation=true&number=10&sort=random`;
        if (user.dietary_preferences) apiUrl += `&diet=${encodeURIComponent(user.dietary_preferences)}`;
        if (user.allergies) apiUrl += `&intolerances=${encodeURIComponent(user.allergies)}`;
        if (user.fav_ingredients) apiUrl += `&includeIngredients=${encodeURIComponent(user.fav_ingredients)}`;
        if (user.avoid_ingredients) apiUrl += `&excludeIngredients=${encodeURIComponent(user.avoid_ingredients)}`;

        console.log(`Fetching new recommendations from API for user: ${email}`);
        const apiResponse = await fetch(apiUrl);
        const data = await apiResponse.json();
        const responseData = data.results || [];

        cache[cacheKey] = {
            timestamp: Date.now(),
            data: responseData
        };

        res.json(responseData);
    } catch (error) {
        console.error('Recommendation Error:', error);
        res.status(500).json({ message: 'An error occurred while fetching recommendations.' });
    }
};

exports.getReviews = async (req, res) => {
    const { recipeId } = req.params;
    try {
        const [reviews] = await db.query(
            'SELECT r.rating, r.review_text, u.email FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.recipe_id = ? ORDER BY r.created_at DESC',
            [recipeId]
        );
        res.json(reviews);
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ message: 'An error occurred on the server.' });
    }
};

exports.addReview = async (req, res) => {
    const { recipe_id, email, rating, review_text } = req.body;
    if (!recipe_id || !email || !rating) {
        return res.status(400).json({ message: 'Recipe ID, email, and rating are required.' });
    }
    try {
        const [users] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }
        const user_id = users[0].id;
        const newReview = { recipe_id, user_id, rating, review_text };
        await db.query('INSERT INTO reviews SET ?', [newReview]);
        res.status(201).json({ message: 'Review added successfully.' });
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ message: 'An error occurred on the server.' });
    }
};

// Fetch all custom recipes from 'my_recipes' table
exports.getCustomRecipes = async (req, res) => {
    try {
        const [recipes] = await db.query('SELECT * FROM my_recipes ORDER BY id DESC');
        res.json(recipes);
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ message: 'Failed to fetch custom recipes.' });
    }
};

// Add a new custom recipe to 'my_recipes' table
exports.addCustomRecipe = async (req, res) => {
    const { title, description, ingredients, image_url } = req.body;
    if (!title || !description || !ingredients) {
        return res.status(400).json({ message: 'Title, description, and ingredients are required.' });
    }
    try {
        const newRecipe = { title, description, ingredients, image_url };
        const [result] = await db.query('INSERT INTO my_recipes SET ?', [newRecipe]);
        res.status(201).json({ id: result.insertId, ...newRecipe });
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ message: 'Failed to add custom recipe.' });
    }
};
