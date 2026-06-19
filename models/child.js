'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Child extends Model {
    
    static associate(models) {
      Child.belongsTo(models.Parent, { foreignKey: 'parentId' });
      Child.belongsTo(models.ClassLevel, { foreignKey: 'classLevelId' });
      Child.belongsTo(models.Group, { foreignKey: 'groupId' });
      Child.hasMany(models.Payment, { foreignKey: 'childId' });
      Child.hasMany(models.Bulletin, { foreignKey: 'childId' });
    }
  }
  
  Child.init({
    firstName: DataTypes.STRING,
    lastName: DataTypes.STRING,
    parentId: DataTypes.INTEGER,
    groupId: DataTypes.INTEGER,
    birthDate: DataTypes.DATE,
    gender: DataTypes.STRING,
    enrollmentDate: DataTypes.DATE,
    status: DataTypes.STRING,
    allergy: DataTypes.BOOLEAN,
    allergyDetails: DataTypes.TEXT,
    specialNeeds: DataTypes.BOOLEAN,
    specialNeedsDetails: DataTypes.TEXT,
    medicalNotes: DataTypes.TEXT,
    doctorContact: DataTypes.STRING,
    image: DataTypes.STRING,
    image_fraudscore: DataTypes.FLOAT,
    image_validation: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    birthCertificate: DataTypes.STRING,
    birthCertificate_fraudscore: DataTypes.FLOAT,
    birthCertificate_validation: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    familyBook: DataTypes.STRING,
    familyBook_fraudscore: DataTypes.FLOAT,
    familyBook_validation: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    classLevelId: DataTypes.INTEGER
  },
   {
    sequelize,
    modelName: 'Child',
  });
  return Child;
}