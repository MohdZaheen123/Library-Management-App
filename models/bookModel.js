import mongoose from 'mongoose'

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Book title is required'],
  },
  author: {
    type: String,
    required: [true, 'Author name is required'],
  },
  isbn: {
    type: String,
    required: [true, 'ISBN is required'],
    unique: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    lowercase: true
  },
  quantity: {
    type: Number,
    required: [true, 'Total stock quantity is required'],
    min: [0, 'Total quantity cannot be negative'],
    validate: {
      validator: Number.isInteger,
      message: 'Quantity must be a whole integer'
    }
  },
  availableQuantity: {
    type: Number,
    required: [true, 'Available quantity is required'],
    min: [0, 'Available quantity cannot be negative'],
    validate: [
      {
        validator: Number.isInteger,
        message: 'Available quantity must be a whole integer'
      }
    ]
  }
}, {
  timestamps: true 
});



const bookModel = mongoose.model('Book', bookSchema);
export default bookModel;
