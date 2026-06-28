import express from 'express'
import { ensureAuthenticated,authorize } from '../middleware/roleMiddleware.js'
import { getallborrowebooks,getallmembers,deletemember } from '../controllers/memberController.js'

const memberRouter = express.Router()


// Route all auntenticated users can access
memberRouter.get('/me/books',ensureAuthenticated,getallborrowebooks)

// Route only librarian can access
memberRouter.get('/',ensureAuthenticated,authorize(['admin']),getallmembers)
memberRouter.delete('/:id',ensureAuthenticated,authorize(['admin']),deletemember)

export default memberRouter