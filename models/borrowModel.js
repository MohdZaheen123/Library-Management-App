import mongoose from 'mongoose'

const borrowSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Member ID is required']
  },
  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book ID is required']
  },
  borrowDate: {
    type: Date,
    required: [true, 'Borrow date is required'],
    default: Date.now
  },
  returnDate: {
    type: Date,
    validate: {
        
      validator: function(value) {
        if (!value) return true; 
        return value >= this.borrowDate;
      },
      message: 'Return date cannot be earlier than the borrow date'
    }
  },
  status: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    enum: {
      values: ['borrowed', 'returned'],
      message: '{VALUE} is not a valid rental status'
    }
  }
}, {
  timestamps: true 
});



const borrowModel = mongoose.model('Borrow', borrowSchema);
export default borrowModel;
