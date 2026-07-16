import mongoose from 'mongoose';

const tokenSchema = new mongoose.Schema(
  {
    tokenNumber: {
      type: Number,
      required: [true, 'Token number is required'],
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    queue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Queue',
      required: [true, 'Queue reference is required'],
    },
    status: {
      type: String,
      enum: ['waiting', 'serving', 'completed', 'cancelled'],
      default: 'waiting',
    },
    sequenceOrder: {
      type: Number,
      required: true,
    },
    servedAt: {
      type: Date,
    },
    cancelledAt: {
      type: Date,
    },
    estimatedWait: {
      type: Number,
      default: 0, // in minutes
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

// Compound index for optimizing sequence queries and duplicate lookups
tokenSchema.index({ queue: 1, status: 1, sequenceOrder: 1 });

const Token = mongoose.model('Token', tokenSchema);
export default Token;
