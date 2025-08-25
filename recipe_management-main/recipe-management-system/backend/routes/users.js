// backend/routes/users.js

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.post('/login', userController.loginOrRegister);
router.get('/profile/:email', userController.getProfile);
router.put('/profile', userController.updateProfile);

module.exports = router;
