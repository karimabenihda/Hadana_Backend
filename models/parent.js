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
    userId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    phone: DataTypes.STRING,
    address: DataTypes.STRING,
    cin: DataTypes.STRING,
    cin_fraudscore: DataTypes.FLOAT,
    cin_validation: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    image: DataTypes.STRING,
    image_fraudscore: DataTypes.FLOAT,
    image_validation: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }

  }, {
    sequelize,
    modelName: 'Parent',
  });
  return Parent;
};