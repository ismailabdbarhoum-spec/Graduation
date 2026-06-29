const mongoose = require('mongoose');

const modelFromClass = (mongooseInstance, modelName, ModelClass) => {
  const schema = new mongooseInstance.Schema(ModelClass.schema, ModelClass.options);
  ModelClass.configureSchema(schema);

  if (mongooseInstance.models[modelName]) {
    return mongooseInstance.models[modelName];
  }

  return mongooseInstance.connection.model(modelName, schema);
};

class PendingUser {
  static schema = {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    role: {
      type: String,
      required: true,
      enum: ['user'],
      default: 'user',
    },

    birthDate: {
      type: Date,
      required: true,
      default: null,
    },

    gender: {
      type: String,
      enum: ['male', 'female'],
      default: null,
    },

    location: {
      type: String,
      trim: true,
      default: null,
    },

    emailVerificationToken: {
      type: String,
      default: null,
      select: false,
    },

    emailVerificationExpires: {
      type: Date,
      default: null,
      select: false,
    },

    /** MongoDB TTL: document is removed shortly after this time. */
    expiresAt: {
      type: Date,
      required: true,
    },
  };

  static options = {
    timestamps: true,
    versionKey: false,
  };

  static configureSchema(schema) {
    schema.path('birthDate').validate(function (value) {
      const minDate = new Date();
      minDate.setFullYear(minDate.getFullYear() - 10);
      return value <= minDate;
    }, 'User must be at least 10 years old');

    schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

    schema.methods.toJSON = function toJSON() {
      const obj = this.toObject();
      delete obj.emailVerificationToken;
      delete obj.emailVerificationExpires;
      return obj;
    };
  }
}

module.exports = modelFromClass(mongoose, 'PendingUser', PendingUser);
