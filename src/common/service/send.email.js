import nodemailer from "nodemailer";
import {    randomInt   } from 'crypto'
import { EMAIL_ADMIN, PASSWORD_EMAIL_ADMIN } from "../../../config/config.service.js";

export const sendEmail=async({to,subject,text,html,attachments})=>{
    
    const transporter=nodemailer.createTransport({
        service:"gmail",
        auth:{
             user:`${EMAIL_ADMIN}`,
            pass:`${PASSWORD_EMAIL_ADMIN}` 

        }
    }
    
    )
    const info=await transporter.sendMail({
        from:`"my saraha" <${EMAIL_ADMIN}>`,
        to,
        subject,
        text,
        html: html || "<b>hello world?</b>",
        attachments:attachments || [] ,
    })
    return info.accepted.length > 0 ? true : false
   
}

/* sendEmail({
    to:"example@gmail.com",
    subject:"email comfirm",
    html:"<h1>hello</h1>",
    attachments:[
    {
        fileName : "photo.png",
        path: resolve("")
    }

]}) */


export const generate_otp= async()=>{
    

    return randomInt(100000,1000000).toString()
}


