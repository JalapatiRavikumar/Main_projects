// backend/routes/favorites.js

const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');

router.get('/:email', favoriteController.getFavorites);
router.post('/add', favoriteController.addFavorite);
router.delete('/remove', favoriteController.removeFavorite);

module.exports = router;
