module.exports = (sequelize, DataTypes) => {
  const WhatsAppAccount = sequelize.define('WhatsAppAccount', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    phoneNumber: {
      type: DataTypes.STRING
    },
    status: {
      type: DataTypes.ENUM('disconnected', 'connected', 'connecting'),
      defaultValue: 'disconnected'
    },
    lastSeen: {
      type: DataTypes.DATE
    },
    sessionData: {
      type: DataTypes.TEXT
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    messageCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    lastMessage: {
      type: DataTypes.DATE
    }
  });

  WhatsAppAccount.associate = (models) => {
    WhatsAppAccount.hasMany(models.OTPMessage, {
      foreignKey: 'whatsappAccountId',
      as: 'otpMessages'
    });
  };

  return WhatsAppAccount;
};