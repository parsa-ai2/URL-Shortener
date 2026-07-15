const sequelize  = require ('../db')
const {  DataTypes} = require('sequelize');

const User = sequelize.define('User', {

  username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    
    },

    password:{
      type: DataTypes.STRING,
      allowNull: false,
    
    }, 
  
    forget_pass:{
      type: DataTypes.STRING,
      allowNull: true,
    },
    },

    {
    timestamps: true,
    }
);

module.exports = {User}