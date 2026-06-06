'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Group extends Model {
 
    static associate(models) {
      Group.hasMany(models.Child, { foreignKey: 'groupId' });
      Group.belongsTo(models.ClassLevel, { foreignKey: 'classlevelId' });
      Group.belongsTo(models.Room, { foreignKey: 'roomId' });
      Group.hasMany(models.Planning, { foreignKey: 'groupId' });
      Group.belongsToMany(models.Educator, { through: 'GroupEducators' });
    }
  }
  Group.init({
    name: DataTypes.STRING,
    classLevelId: DataTypes.INTEGER,
    roomId: DataTypes.INTEGER,
    capacity: DataTypes.INTEGER,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Group',
  });
  return Group;
};