import express from 'express'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser'
import cors from 'cors'


dotenv.config()

const app = express()
const port = process.env.PORT


app.use(cors({origin:process.env.FRONTEND_URL,credentials:true}))
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(express.static('public'))
app.use(cookieParser())

app.listen(port,()=>console.log(`App listen on ${port}`))
