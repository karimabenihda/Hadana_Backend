'use strict';
const {
  Model
} = require('sequelize');

const Planning=require('./planning')
const Group=require('./group')
module.exports = (sequelize, DataTypes) => {
  class Room extends Model {
  
    
    static associate(models) {
   
Room.hasOne(models.Planning, { foreignKey: 'roomId' })
Room.hasMany(models.Group, { foreignKey: "roomId" });

    }
  }
  Room.init({
    intitule: DataTypes.STRING,
    status: DataTypes.STRING,
    capacity: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Room',
  });
  return Room;
};