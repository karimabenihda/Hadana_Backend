'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Educator extends Model {
    
    static associate(models) {
      Educator.belongsTo(models.User, { foreignKey: 'userId' });
      Educator.hasMany(models.Planning, { foreignKey: 'educatorId' });
      Educator.hasMany(models.Bulletin, { foreignKey: 'educatorId' });
      Educator.belongsToMany(models.Group, { through: 'GroupEducators' });
    }
  }
  Educator.init({
    userId: DataTypes.INTEGER,
    planingId:DataTypes.INTEGER,
    phone: DataTypes.STRING,
    birthDate:DataTypes.DATE,
    speciality: DataTypes.STRING,
    salary: DataTypes.DECIMAL,
    status: DataTypes.STRING,
    hireDate: DataTypes.DATE,
    image: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Educator',
  });
  return Educator;
};