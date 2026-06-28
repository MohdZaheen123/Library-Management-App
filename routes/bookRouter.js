import express from "express";
import { authorize, ensureAuthenticated } from "../middleware/roleMiddleware.js";
import {getAllBooks,getBookDetails,addBook,updateBook,deleteBook,borrowBook,returnBook} from '../controllers/bookController.js'

const bookRouter=express.Router();

// Route accessible to all authenticated users
bookRouter.get('/',ensureAuthenticated,getAllBooks);
bookRouter.get('/:id',ensureAuthenticated,getBookDetails)
bookRouter.post('/:id/borrow',ensureAuthenticated,borrowBook) 
bookRouter.post('/:id/return',ensureAuthenticated,returnBook) 

// Route accessible only to librarian
bookRouter.post('/',ensureAuthenticated,authorize(['admin']),addBook) 
bookRouter.put('/:id',ensureAuthenticated,authorize(['admin']),updateBook)
bookRouter.delete('/:id',ensureAuthenticated,authorize(['admin']),deleteBook)

export default bookRouter