const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const { User } = require('../models/user.models');
const { short_url } = require('../models/shorturl.models');
const { generateUniqueString } = require('../utils/helpers');

  router.get('/login', (req, res) => {
    res.render('user/login');
  });
  
  router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password required"
      });
    }
    
    const exists_user = await User.findOne({
      where: {
        [Op.or]: [
          { username },
          { email: username }
        ]
      }
    });
    
    if (!exists_user) {
      return res.status(401).json({
        message: "Authentication failed"
      });
    }

  const match = await bcrypt.compare(password, exists_user.password);
  console.log("PASSWORD FROM FORM:", password);
  console.log("PASSWORD IN DB:", exists_user.password);
  console.log("COMPARE RESULT:", await bcrypt.compare(password, exists_user.password));
  console.log("IS HASH?", exists_user.password.startsWith('$2b$'));
  if (!match) {
    return res.status(401).json({
      message: "Authentication failed"
    });
  }
  
  req.session.user = {
    id: exists_user.id,
    username: exists_user.username,
    email: exists_user.email
  };
  

  return res.json({
    success: true,
    redirect: '/'
  });
});

router.get('/forget', (req,res)=>{
  res.render('user/forget',{ message : ''});
});

router.post('/forget',async (req,res)=>{
  
  const randomString = generateUniqueString(20);
  const { email } =req.body
  const user = await User.findOne({
    where: {
      email: email
  }
  })
  

    if (!user) {
    return res.send('user not find');
  }


      user.forget_pass = randomString
      await user.save();

      console.log(`http://localhost:3000/forget/${randomString}`);
    

  res.render('user/forget',{ 
    message : 'we sent a link to your email'});
});

router.get('/forget/:forget_key', (req,res)=>{
  res.render('user/reset-pass',{ message : ''});
});

router.post('/forget/:forget_key', async (req, res) => {
  try {
    const { password, confirmPassword } = req.body;

    if (!password || !confirmPassword) {
      return res.render('user/reset-pass', {
        message: 'Fill all fields'
      });
    }

    if (password !== confirmPassword) {
      return res.render('user/reset-pass', {
        message: 'Password mismatch'
      });
    }

    const user = await User.findOne({
      where: {
        forget_pass: req.params.forget_key
      }
    });

    if (!user) {
      return res.redirect('/login');
    }

user.password = await bcrypt.hash(password, 10);
await user.save();

    return res.render('user/reset-pass', {
      message: '✅ Your password has been updated'
    });

  } catch (err) {
    console.log(err); 
    return res.status(500).render('user/reset-pass', {
      message: '❌ Server error'
    });
  }
});

router.get('/u/:key', async (req, res) => {
  try {
    const link = await short_url.findOne({
      where: {
        key: req.params.key
      }
    });

    if (link) {
      return res.redirect(link.url);
    } else {
      return res.redirect('/');
    }

  } catch (err) {
    console.log(err);
    return res.redirect('/');
  }
});




module.exports = router;