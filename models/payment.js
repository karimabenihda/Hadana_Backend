'use strict';
const {
  Model
} = require('sequelize');
const Parent=require('./parent');
const Child=require('./child');
const Invoice=require('./invoice')

module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {
    
    static associate(models) {
Payment.belongsTo(models.Invoice,{foreignKey:'invoiceId'})
Payment.belongsTo(models.Parent,{foreignKey:'parentId'})
Payment.belongsTo(models.Child,{foreignKey:'childId'})
    }
  }
  Payment.init({
    invoiceId: DataTypes.INTEGER,
    childId: DataTypes.INTEGER,
    parentId: DataTypes.INTEGER,    
    amount: DataTypes.DECIMAL,
    paymentDate: DataTypes.DATE,
    method: DataTypes.STRING,
    status: DataTypes.STRING,
    transactionRef: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Payment',
  });
  return Payment;
};