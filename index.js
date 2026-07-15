const sequelize  = require ('./db')
const express = require('express');
const session = require('express-session');
const isAuthenticated = require('./Middleware/ath.Middleware');
const crypto = require('crypto');
const {User} = require('./models/user.models');
const {short_url} = require('./models/shorturl.models');
const athRoutes = require('./routes/ath.routes');
const { generateUniqueString } = require('./utils/helpers');
const userRoutes = require('./routes/user.routes');

const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: 'mySecretKey',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 // 1 ساعت
  }
}));  

sequelize.sync({ force: false })
  .then(() => {
    console.log("Database & table created!");
  })
  .catch((err) => {
    console.error(err);
  });


app.use('/', athRoutes);

app.use('/', userRoutes);



// register
app.get('/register', (req, res) => {
  res.render('user/register');  
});

app.post('/register', async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;
    
    if (!username || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: "Missing fields" });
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
    
    await User.create({
      username,
      email,
      password: hashedPassword
    });
    
    return res.status(200).json({ redirect: "/login" });
    
  } catch (err) {
    console.log("REGISTER ERROR:", err);
    
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({
        message: "Username or email already exists"
      });
    }
    
    return res.status(500).json({
      message: err.message
    });
  }
});


//url_shorted
app.get('/',isAuthenticated,(req, res) => {
  console.log(req.session.user);
  res.render('index',{key:''} );
});

app.post('/',isAuthenticated,async (req, res) => {
  const{original_url} = req.body;
  
  let key;
  let exists = true;
  let attempts = 0;
  
  while (exists && attempts < 10) {
    key = generateUniqueString();
    exists = await short_url.findOne({
  where: {
    key
  }
});
    attempts++;
  }

  if (exists) {
    return res.status(500).send("Failed to generate unique key");
  }

if (!original_url) {
  return res.status(400).send("URL is required");
}
  await short_url.create({
  url: original_url,
  key
});
    
  console.log("CREATED:", {
  url: original_url,
  key
});

  res.render('index',{key})

});


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});





//https://www.google.com