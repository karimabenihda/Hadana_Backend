'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class PlanningEducator extends Model {
     
    static associate(models) {
      PlanningEducator.belongsTo(models.Planning, { foreignKey: 'planningId' });
      PlanningEducator.belongsTo(models.Educator, { foreignKey: 'educatorId' });
    }
  }
  PlanningEducator.init({
    planningId: DataTypes.INTEGER,
    educatorId: DataTypes.INTEGER,
    role: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'PlanningEducator',
  });
  return PlanningEducator;
};