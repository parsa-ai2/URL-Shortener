
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite'});

sequelize.sync({ force: false })
  .then(() => {
    console.log("Database & table created!");
  })
  .catch((err) => {
    console.error(err);
  });


module.exports = sequelize;