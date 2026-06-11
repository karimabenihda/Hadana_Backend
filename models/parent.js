'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Parent extends Model {
     
    static associate(models) {
      Parent.belongsTo(models.User, { foreignKey: 'userId' });
      Parent.hasMany(models.Child, { foreignKey: 'parentId' });
      Parent.hasMany(models.Invoice, { foreignKey: 'parentId' });
      Parent.hasMany(models.Payment, { foreignKey: 'parentId' });
    }
  }
  Parent.init({
    userId: DataTypes.INTEGER,
    phone: DataTypes.STRING,
    address: DataTypes.STRING,
    image: DataTypes.STRING

  }, {
    sequelize,
    modelName: 'Parent',
  });
  return Parent;
};