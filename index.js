
import express from 'express'
import dbconnection from './config/connection.js'
import memberRouter from './routes/memberRouter.js'
import authRouter from './routes/authRouter.js'
import bookRouter from './routes/bookRouter.js'
import dotenv from 'dotenv'
import cors from 'cors'

dotenv.config()
dbconnection()

const PORT=process.env.PORT||5000;

const app=express()
app.use(express.json())
app.use(cors())

app.get('/', (req, res) => res.send('ok'))

app.use('/api/auth',authRouter) 
app.use('/api/books',bookRouter)
app.use('/api/members',memberRouter)


app.listen(PORT,()=>{
    console.log(`Server started at port ${PORT}`)
})