const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  barber: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  service: {
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    duration: {
      type: Number,
      required: true // in minutes
    }
  },
  appointmentDate: {
    type: Date,
    required: true
  },
  appointmentTime: {
    type: String,
    required: true
  },
  clientAddress: {
    street: {
      type: String,
      default: ''
    },
    city: {
      type: String,
      default: 'Lagos'
    },
    state: {
      type: String,
      default: 'Lagos'
    },
    coordinates: {
      lat: {
        type: Number,
        default: 6.5244
      },
      lng: {
        type: Number,
        default: 3.3792
      }
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'verified'],
    default: 'pending'
  },
  clientVerified: {
    type: Boolean,
    default: false
  },
  clientVerifiedAt: {
    type: Date
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'escrow', 'paid', 'released'],
    default: 'pending'
  },
  reviewStatus: {
    type: String,
    enum: ['pending', 'submitted'],
    default: 'pending'
  },
  disputeStatus: {
    type: String,
    enum: ['none', 'pending', 'resolved'],
    default: 'none'
  },
  disputeReason: {
    type: String
  },
  disputeDate: {
    type: Date
  },
  disputeResolution: {
    type: String
  },
  weatherInfo: {
    temperature: {
      type: Number
    },
    condition: {
      type: String
    },
    description: {
      type: String
    },
    humidity: {
      type: Number
    },
    windSpeed: {
      type: Number
    },
    fetchedAt: {
      type: Date
    }
  },
  notes: {
    type: String,
    default: ''
  },
  whatsappSent: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  cancellationReason: {
    type: String
  }
}, {
  timestamps: true
});

// Update completedAt when status changes to completed
bookingSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    if (this.status === 'completed' && !this.completedAt) {
      this.completedAt = new Date();
    } else if (this.status === 'cancelled' && !this.cancelledAt) {
      this.cancelledAt = new Date();
    }
  }
  
  if (this.isModified('clientVerified') && this.clientVerified && !this.clientVerifiedAt) {
    this.clientVerifiedAt = new Date();
  }
  
  next();
});

// Index for efficient queries
bookingSchema.index({ barber: 1, appointmentDate: 1 });
bookingSchema.index({ client: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ paymentStatus: 1 });

module.exports = mongoose.model('Booking', bookingSchema);