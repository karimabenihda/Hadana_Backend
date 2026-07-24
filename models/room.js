'use strict';
const {
  Model
} = require('sequelize');


module.exports = (sequelize, DataTypes) => {
  class Room extends Model {
  
    
    static associate(models) {
Room.hasMany(models.Planning, { foreignKey: 'roomId' }); // ✅ hasMany, not hasOne

// Room.hasOne(models.Planning, { foreignKey: 'roomId' })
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