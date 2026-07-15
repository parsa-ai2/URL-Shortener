const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const isAuthenticated = require('../Middleware/ath.Middleware');
const { User } = require('../models/user.models');
const { short_url } = require('../models/shorturl.models');



router.get('/profile',isAuthenticated,async (req, res) => {
  const user =await User.findOne({
    where :{
      id: req.session.user.id
    }
  }) 
  
  res.render('user/profile', {
    username: user.username,
    email: user.email,
    error: req.query.error || null
  });
});


//update profile
router.post('/profile',isAuthenticated,async (req, res) => {
  const user =await User.findByPk(req.session.user.id);
  const { username, email, password, confirmPassword } = req.body;
  
  const updateData = {};

  // 🔴 check username
  if (username && username !== user.username) {
    const existingUser = await User.findOne({ where: { username } });
    
    if (existingUser && existingUser.id !== user.id) {
      return res.redirect('/profile?error=username_taken');
    }
    
    updateData.username = username;
  }
  
  
  // 🔴 check email
  if (email && email !== user.email) {
    const existingEmail = await User.findOne({ where: { email } });
    
    if (existingEmail && existingEmail.id !== user.id) {
      return res.redirect('/profile?error=email_taken');
    }
    
    updateData.email = email;
  }
  
if (password || confirmPassword) {

  if (!password || !confirmPassword) {
    return res.redirect('/profile?error=password_required');
  }

  if (password !== confirmPassword) {
    return res.redirect('/profile?error=password_mismatch');
  }

  if (password.length < 6) {
    return res.redirect('/profile?error=password_short');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  updateData.password = hashedPassword;
}
  
  await user.update(updateData);
  
  req.session.user.username = updateData.username || req.session.user.username;
  req.session.user.email = updateData.email || req.session.user.email;
  
  res.redirect('/profile?success=1');
});


//history
router.get('/history', isAuthenticated, async (req, res) => {

  const history = await short_url.findAll();

  res.render('user/history', {
    history: history.map(h => ({
      originalUrl: h.url,
      shortUrl: `http://localhost:3000/u/${h.key}`
    }))
  });
});



module.exports = router;

