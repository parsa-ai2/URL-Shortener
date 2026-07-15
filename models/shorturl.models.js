const sequelize  = require ('../db')
const { DataTypes} = require('sequelize');
  
  const short_url =sequelize.define('shorturl', {

  url: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    key: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
          }
  },
  {
  tableName: 'shorturls',   
  timestamps: true
}
);

module.exports = {short_url}