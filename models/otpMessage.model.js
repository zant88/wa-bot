module.exports = (sequelize, DataTypes) => {
  const OTPMessage = sequelize.define('OTPMessage', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    recipientNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'sent', 'failed'),
      defaultValue: 'pending'
    },
    errorMessage: {
      type: DataTypes.TEXT
    },
    appKey: {
      type: DataTypes.STRING,
      allowNull: false
    },
    messageId: {
      type: DataTypes.STRING
    }
  });

  OTPMessage.associate = (models) => {
    OTPMessage.belongsTo(models.WhatsAppAccount, {
      foreignKey: 'whatsappAccountId',
      as: 'whatsappAccount'
    });
  };

  return OTPMessage;
};