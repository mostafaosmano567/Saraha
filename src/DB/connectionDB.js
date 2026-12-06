import mongoose from "mongoose";
import { DB_URI } from "../../config/config.service.js";

export default async function connectionDB(){
    try{
        await mongoose.connect(DB_URI,{serverSelectionTimeoutMS:5000*3})
        console.log("DB is connected")
    }catch(error){
        console.log("db failed")
        console.log(error.message);
    }
}