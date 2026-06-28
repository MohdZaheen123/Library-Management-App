import bookModel from '../models/bookModel.js'
import borrowModel from '../models/borrowModel.js'

async function getAllBooks(req,res){
    try {
        const page = req.query.page||1
        const limit=req.query.limit||10;
        const skip = (page-1)*limit;
        const count = await bookModel.countDocuments();
        const books =await bookModel.find().sort({_id:-1}).skip(skip).limit(limit);
        if (books.length > 0) {
            res.status(200).json({
                message: "Data retrieved successfully",
                data: books,
                currentPage: page,
                totalPages: Math.ceil(count / limit),
                count: count
            });
        }
        else{
            res.status(204).json({
                message: "Data not found",
                count: count
            });
        }
    } catch (error) {
        res.status(500).json({message:error.message})
    }    
}

async function getBookDetails(req,res){
    try {
        const id = req.params.id
        if(!id) return res.status(422).json({message:'Book id required'});
        const book = await bookModel.findOne({_id:id})
        if(book){
            return res.status(200).json(book);
        }
        return res.status(204).json({message:'Book not found'})
    } catch (error) {
        return res.status(500).json({message:error.message})
    }
}

async function addBook(req,res){
    try {
        const {title,author,isbn,category,quantity,availableQuantity}=req.body
        if(!title || !author|| !isbn|| !category|| !quantity||!availableQuantity){
            return res.status(422).json({message:'Please fill in all required fields (tittle,author,isbn,category,quantity,availableQuantity)'})
        }
        const newBook =await new bookModel({title,author,isbn,category,quantity,availableQuantity})
        await newBook.save();
        return res.status(200).json(newBook)
    } catch (error) {
        return res.status(500).json({message:error.message})
    }
}

async function updateBook(req,res){
    try {
        const id =req.params.id
        const newData = req.body
        if(!id) return res.status(422).json({message:'Please provide id'})
        
        const book = await bookModel.findById(id)
        if(book){
            await book.deleteOne() 
            const newBook = await new bookModel(newData);
            newBook.save()
            return res.status(200).json({message:"Updated successfully"})
        }

        return res.status(404).json({message:"Book not found"})
    } catch (error) {
        return res.status(500).json({message:error.message})
    }
}

async function deleteBook(req,res){
    try {
        const id = req.params.id
        if(!id) return res.status(422).json({message:"Please provide id"})
        const book = await bookModel.findById(id);
        if(!book) return res.status(404).json({message:"Book not found"})
        await book.deleteOne()
        return res.status(200).json({message:"Deleted successfully"})
    } catch (error) {
        return res.status(500).json({message:error.message})
    }
}

async function borrowBook(req,res) {
    const id =req.params.id
    const user_id= req.user.id
    if(!id) return res.status(422).json({message:"Please provide id"})
    const book = await bookModel.findById(id)
    if(!book) return res.status(401).json({message:"Book not found"})
    if(book.availableQuantity==0) return res.status(200).json({message:"Book out of stock"})
    const alreadyBorrowed = await borrowModel.findOne({ 
        userId: user_id, 
        bookId: id, 
        status: 'borrowed' 
    });
        
    if (alreadyBorrowed) {
        return res.status(200).json({ message: "Book already borrowed" });
    }
    
    const newBorrow = await new borrowModel({userId:user_id,bookId:id,status:'borrowed'})
    newBorrow.save()

    book.availableQuantity -= 1;
    await book.save();
    return res.status(200).json({message:"Book borrowed successfully"})
}

async function returnBook(req,res){
    const book_id=req.params.id
    const user_id=req.user.id
    
    const borrow = await borrowModel.findOne({userId:user_id,bookId:book_id})
    if(!borrow) return res.status(404).json({message:"Borrow record not found"})
    
    await borrow.deleteOne()
    const book = await bookModel.findById(book_id)
    book.availableQuantity+=1
    book.save();

    return res.status(200).json({message:'Book returned successfully'})
}

export {getAllBooks,getBookDetails,addBook,updateBook,deleteBook,borrowBook,returnBook} 