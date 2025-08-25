// backend/routes/recipes.js

const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');

router.get('/search', recipeController.searchRecipes);
router.get('/recommendations/:email', recipeController.getRecommendations);
router.get('/:recipeId/reviews', recipeController.getReviews);
router.post('/review', recipeController.addReview);
router.get('/custom', recipeController.getCustomRecipes);
router.post('/custom', recipeController.addCustomRecipe);

module.exports = router;
