'use strict';
const {
  Model
} = require('sequelize');
const User =require('./user')
module.exports = (sequelize, DataTypes) => {
  class Admin extends Model {
     
    static associate(models) {
 Admin.belongsTo(models.User, { foreignKey: 'userId' });    }
  }
  Admin.init({
    userId: DataTypes.INTEGER,
    phone: DataTypes.STRING,
    permissions: DataTypes.STRING,
    status: DataTypes.STRING,
    image: DataTypes.STRING

  }, {
    sequelize,
    modelName: 'Admin',
  });
  return Admin;
};