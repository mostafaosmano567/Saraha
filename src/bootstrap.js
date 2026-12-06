import express from "express"
import cors from "cors"
import connectionDB from "./DB/connectionDB.js"
import { userRouter } from "./modules/users/user.controller.js"
import {connectionRedis,  redis_client } from "./DB/connection.redis.js"
import { getValue, setKeyValue } from "./DB/srevices/redis.service.js"
import messageRouter from "./modules/messages/message.controller.js"
import rateLimit from "express-rate-limit"
import helmet from "helmet"
import { allowOrigins, PORT } from "../config/config.service.js"

import * as dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

const app =express()
const limiter = rateLimit({
    windowMs: 60 * 1000 , // 1 minute
    limit: 30 ,
    message:{
        success:false,
        message:"Too many requests from this IP, please try again after a 1 minute"
    },
    skip:(req)=>req.path=="/users/profile",
    standardHeaders:true,
    legacyHeaders:false,
    //skipFailedRequests:true,         //here we can skip the failed requests from counting in the limit
    //skipSuccessfulRequests:true,     //here we can skip the successful requests from counting in the limit
    //statusCode:400,
    /* handelr:(req,res)=>{
        res.status(400).json({
            message:"Game Over"       // here we can customize the message for the limit exceeded priority  
        })
    } */
})
const port =PORT





const checkOrigin = {origin:function(origin,callback){
            if([...allowOrigins,undefined].includes(origin)){
                callback(null,true)
            }else{
                callback( new Error("not allowed origin"))
            }
        }}

const bootstrap = async()=>{
    try{
        app.use(cors(checkOrigin),limiter,helmet())
        app.listen(port,()=>{
        console.log('server running')
    })

        app.use(express.json())
        

    
        app.get("/",(req,res)=>{
            res.status(200).json({message: "hello world"})})
        app.use('/users',userRouter)
        app.use("/messages",messageRouter)
        app.use("/*demo",(req,res,next)=>{
            res.status(404).json({message:"this is demo route"})
        })

        app.use((err, req, res, next) => {
            console.error(err.stack);
            res.status(err.cause || 500).json({error:err.message,stack:err.stack});
        });

        await connectionRedis()
        await connectionDB()
    }catch(error){
        console.log(error)
    }
}
export default bootstrap