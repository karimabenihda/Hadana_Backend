'use strict';
const {
  Model
} = require('sequelize');

const Planning=require('./planning')

module.exports = (sequelize, DataTypes) => {
  class Room extends Model {
  
    
    static associate(models) {
Room.hasOne(models.Planning)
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