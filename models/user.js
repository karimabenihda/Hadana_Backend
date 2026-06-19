'use strict';
const {
  Model
} = require('sequelize');

const Admin=require("./admin")
const Educator=require("./educator")
const Parent=require("./parent")

const Message=require('./message')
const Absence=require('./absence')




module.exports = (sequelize, DataTypes) => {
  class User extends Model {
     
    static associate(models) {
User.hasMany(models.Admin,{foreignKey:'userId'});
// User.hasMany(models.Child,{foreignKey:'userId'});
User.hasMany(models.Educator,{foreignKey:'userId'});
User.hasMany(models.Parent,{foreignKey:'userId'});

User.hasMany(models.Message,{foreignKey:'userId'});
User.hasMany(models.Absence,{foreignKey:'userId'});




       }
       
  }
  User.init({
    firstname: DataTypes.STRING,
    lastname: DataTypes.STRING,
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    phone: DataTypes.STRING,
    role: DataTypes.STRING,
    activate: DataTypes.BOOLEAN,
    verificationToken:DataTypes.STRING,
    verificationTokenExpiry:DataTypes.DATE,
  
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};