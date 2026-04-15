const express = require('express');
const router = express.Router();
const { signup, login, getMe, getMyCourses } = require('../controllers/userAuthController');
const { userProtect } = require('../middleware/userAuth');

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', userProtect, getMe);
router.get('/my-courses', userProtect, getMyCourses);

module.exports = router;
