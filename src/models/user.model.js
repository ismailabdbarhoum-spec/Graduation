const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');
const modelFromClass = (mongooseInstance, modelName, ModelClass) => {
  const schema = new mongooseInstance.Schema(ModelClass.schema, ModelClass.options);
  ModelClass.configureSchema(schema);

  if (mongooseInstance.models[modelName]) {
    return mongooseInstance.models[modelName];
  }

  return mongooseInstance.connection.model(modelName, schema);
};

class User {
  static schema = {

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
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
      enum: ['user', 'engineer', 'company', 'admin'],
    },

    accountStatus: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
      index: true,
    },

    /** Single device token for FCM push (Firebase Cloud Messaging). */
    fcmToken: {
      type: String,
      default: null,
      index: true,
      sparse: true,
      select: false,
    },

    phoneWhatsapp: {
      type: String,
      trim: true,
      default: null,
    },

    verification: {
      email: {
        isVerified: {
          type: Boolean,
          default: false,
        },
        verificationToken: {
          type: String,
          default: null,
          select: false,
        },
        verificationTokenExpires: {
          type: Date,
          default: null,
          select: false,
        },
      },

      whatsapp: {
        phoneNumber: {
          type: String,
          default: null,
        },
        isVerified: {
          type: Boolean,
          default: false,
        },
        verificationToken: {
          type: String,
          default: null,
          select: false,
        },
        verificationTokenExpires: {
          type: Date,
          default: null,
          select: false,
        },
      },
    },

    password: {
      type: String,
      select: false,
      minlength: 8,
      default: null,
    },

    passwordReset: {
      verificationToken: {
        type: String,
        default: null,
        select: false,

      },
      verificationTokenExpires: {
        type: Date,
        default: null,
        select: false,

      },
    },

    googleId: {
      type: String,
      default: null,
      index: true,
      sparse: true,
      select: false,
    },

    authProvider: {
      type: String,
      enum: ['google', 'local'],
      default: 'local',
    },

    profileImageUrl: {
      type: String,
      default: null,
    },

    birthDate: {
      type: Date,
      default: null,
    },

    gender: { type: String, enum: ['male', 'female'] },

    location: { type: String, trim: true, default: null },
  };

  static options = {
    timestamps: true,
    versionKey: false,
  };

  static configureSchema(schema) {
    schema.plugin(mongoosePaginate);

    schema.path('birthDate').validate(function (value) {
      const minDate = new Date();
      minDate.setFullYear(minDate.getFullYear() - 10);
    
      return value <= minDate;
    }, "User must be at least 10 years old");
    
    schema.methods.toJSON = function toJSON() {
      const obj = this.toObject();

      if (obj.verification) {
        if (obj.verification.email) {
          delete obj.verification.email.verificationToken;
          delete obj.verification.email.verificationTokenExpires;
        }

        if (obj.verification.whatsapp) {
          delete obj.verification.whatsapp.verificationToken;
          delete obj.verification.whatsapp.verificationTokenExpires;
        }
      }

      delete obj.googleId;
      delete obj.password;
      delete obj.passwordReset;
      delete obj.fcmToken;
      delete obj.authProvider;
      return obj;
    };
  }
}

module.exports = modelFromClass(mongoose, 'User', User);
