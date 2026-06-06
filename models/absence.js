'use strict';
const {
  Model
} = require('sequelize');
  const User=require('./user')
module.exports = (sequelize, DataTypes) => {
  class Absence extends Model {
    
    static associate(models) {
Absence.belongsTo(models.User,{foreignKey:'userId'});
    }
  }
  Absence.init({
    userId: DataTypes.INTEGER,
    intitule: DataTypes.STRING,
    date: DataTypes.DATE,
    isJustificated: DataTypes.BOOLEAN,
    reason: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Absence',
  });
  return Absence;
};