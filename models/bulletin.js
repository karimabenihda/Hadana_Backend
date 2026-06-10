'use strict';
const {
  Model
} = require('sequelize');

const Child=require('./child')
const Educator=require('./educator')

module.exports = (sequelize, DataTypes) => {
  class Bulletin extends Model {
  
    
    static associate(models) {
Bulletin.belongsTo(models.Child, { foreignKey: 'childId' });
Bulletin.belongsTo(models.Educator, { foreignKey: 'educatorId' })
    }
  }
  Bulletin.init({
    educatorId: DataTypes.INTEGER,
    childId: DataTypes.INTEGER,
    skill: DataTypes.STRING,
    evaluation: DataTypes.STRING,
    note: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Bulletin',
  });
  return Bulletin;
};