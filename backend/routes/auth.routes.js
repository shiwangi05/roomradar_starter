const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const authCtrl = require('../controllers/auth.controller');

router.post('/register', [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 })
], authCtrl.register);

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], authCtrl.login);

module.exports = router;
