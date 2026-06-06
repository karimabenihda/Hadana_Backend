'use strict';
const {
  Model
} = require('sequelize');
const Child = require('./child');
const Group = require('./group');

module.exports = (sequelize, DataTypes) => {
  class ClassLevel extends Model {
   
    static associate(models) {
ClassLevel.hasMany(models.Child,{foreignKey:'classlevelId'})  
ClassLevel.hasMany(models.Group,{foreignKey:'classlevelId'})

}
  }
  ClassLevel.init({
    label: DataTypes.STRING,
    minAge: DataTypes.INTEGER,
    maxAge: DataTypes.INTEGER,
    pricing: DataTypes.DECIMAL
  }, {
    sequelize,
    modelName: 'ClassLevel',
  });
  return ClassLevel;
};