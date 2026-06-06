'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Document extends Model {
    
    static associate(models) {
      Document.belongsTo(models.User, { foreignKey: 'userId' });
    }
  }
  Document.init({
    userId: DataTypes.INTEGER,
    typo: DataTypes.STRING,
    file: DataTypes.STRING,
    verified: DataTypes.BOOLEAN,
    fraudScore: DataTypes.FLOAT
  }, {
    sequelize,
    modelName: 'Document',
  });
  return Document;
};