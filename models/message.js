'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Message extends Model {
   
    static associate(models) {
      Message.belongsTo(models.User, { foreignKey: 'userId' });
    }
  }
  Message.init({
    userId: DataTypes.INTEGER,
    titre: DataTypes.STRING,
    description: DataTypes.STRING,
    typo: DataTypes.STRING,
    publish: DataTypes.BOOLEAN,
    isCollectif: DataTypes.BOOLEAN,
    image: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Message',
  });
  return Message;
};