'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class EducatorGroup extends Model {
    static associate(models) {
      EducatorGroup.belongsTo(models.Educator, {
        foreignKey: 'educatorId'
      });

      EducatorGroup.belongsTo(models.Group, {
        foreignKey: 'groupId'
      });
    }
  }

  EducatorGroup.init(
    {
      educatorId: DataTypes.INTEGER,
      groupId: DataTypes.INTEGER,
      role: DataTypes.STRING,
      startDate: DataTypes.DATE,
      endDate: DataTypes.DATE,
      status: DataTypes.STRING
    },
    {
      sequelize,
      modelName: 'EducatorGroup',
    }
  );

  return EducatorGroup;
};