'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Planning extends Model {
  
    static associate(models) {
      Planning.belongsToMany(models.Educator, { through: models.PlanningEducator, foreignKey: 'planningId', otherKey: 'educatorId' });
      Planning.belongsTo(models.Group, { foreignKey: 'groupId' });
      Planning.belongsTo(models.Room, { foreignKey: 'roomId' });
    }
  }
  Planning.init({
    educatorId: DataTypes.INTEGER,
    groupId: DataTypes.INTEGER,
    roomId: DataTypes.INTEGER,
    dayOfWeek: DataTypes.STRING,
    startTime: DataTypes.TIME,
    endTime: DataTypes.TIME,
    activity: DataTypes.STRING,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Planning',
  });
  return Planning;
};