'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Educator extends Model {
    
    static associate(models) {
    Educator.belongsTo(models.User, { foreignKey: 'userId' });
    Educator.belongsToMany(models.Planning, { through: models.PlanningEducator, foreignKey: 'educatorId', otherKey: 'planningId'});    
    Educator.hasMany(models.Bulletin, { foreignKey: 'educatorId' });
    Educator.belongsToMany(models.Group, { through: models.EducatorGroup,foreignKey: 'educatorId',otherKey: 'groupId'});
    }
  }
  Educator.init({
    userId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    phone: DataTypes.STRING,
    birthDate:DataTypes.DATE,
    speciality: DataTypes.STRING,
    salary: DataTypes.DECIMAL,
    status: DataTypes.STRING,
    hireDate: DataTypes.DATE,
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
    modelName: 'Educator',
  });
  return Educator;
};