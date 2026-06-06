'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Invoice extends Model {

    static associate(models) {
      Invoice.belongsTo(models.Child, { foreignKey: 'childId' });
      Invoice.belongsTo(models.Parent, { foreignKey: 'parentId' });
      Invoice.belongsTo(models.ClassLevel, { foreignKey: 'classLevelId' });
      Invoice.hasMany(models.Payment, { foreignKey: 'invoiceId' });
    }
  }
  Invoice.init({
    childId: DataTypes.INTEGER,
    parentId: DataTypes.INTEGER,
    classLevelId: DataTypes.INTEGER,
    issueDate: DataTypes.DATE,
    dueDate: DataTypes.DATE,
    period: DataTypes.STRING,
    totalAmount: DataTypes.DECIMAL,
    paidAmount: DataTypes.DECIMAL,
    status: DataTypes.STRING,
    tariffType: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Invoice',
  });
  return Invoice;
};