import mongoose from "mongoose";
import userModel from "../../DB/models/user.model.js";
import * as dbService from "../../DB/srevices/DB.service.js";
import * as redis_Service from "../../DB/srevices/redis.service.js";
import { Decrypt, Encrypt } from "../../common/security/encrypt.js";
import {hashSync,compareSync} from "bcrypt";
import jwt from "jsonwebtoken";
import  {OAuth2Client} from 'google-auth-library';
const client = new OAuth2Client();
import * as bcrypt from "../../common/security/hash.js";
import { providerEnum } from "../../common/enum/user.enum.js";
import { randomUUID } from "node:crypto";
import { send_otp } from "./user.helper.js/send.otp.js";
import { ACCESS_TOKEN_SEGNITURE, AUDIENCE, ENCRYPT_PHONE, REFRESH_TOKEN_SEGNITURE, SALT_ROUNDS } from "../../../config/config.service.js";
import { success_response } from "../../common/utils/success.response.js";

// ========================= SignUp with email =========================
export const signupWithGmail= async (req,res,next)=>{
    try{
        const {idToken}=req.body
        const ticket = await client.verifyIdToken({
            idToken,
            audience: AUDIENCE
        });
    const {picture,given_name,family_name,email_verified,email} = ticket.getPayload();
    let user=await dbService.findOne({model:userModel,filter:{email:email.toLowerCase()}})
    if(!user){
        user =await dbService.create({model:userModel,
            data:{fname:given_name
            ,lname:family_name
            ,email:email
            ,profileImage:picture,
            isConfiremed:email_verified,
        provider:providerEnum.google}
    })}
    const accessToken =jwt.sign({id:user._id,email:user.email},ACCESS_TOKEN_SEGNITURE,{
                    expiresIn:60*5
                })
    const refreshToken =jwt.sign({id:user._id,email:user.email},REFRESH_TOKEN_SEGNITURE,{
                    expiresIn:60*5
                })
    success_response({res,statusCode:200,data:{accessToken,refreshToken}})

    }catch(error){
        next(error)
    }
}

// ========================= SignUp =========================
export const signup=async (req,res,next)=>{
    try{
        const {fname,lname,email,password,gender,age,phone,profileImage}=req.body
        const emailIsExist = await dbService.findOne({model:userModel,
            filter:{email:email.toLowerCase()}
        })
        if(emailIsExist){
            throw new Error('this email is already exist',{cause:400}) 
        }

        const hashpassword=hashSync(password,SALT_ROUNDS)
        const Encryptphone=Encrypt(phone,ENCRYPT_PHONE)
        const user=await dbService.create({model:userModel,
            data:{
                fname,
                lname,
                email:email.toLowerCase(),
                password:hashpassword,
                gender,
                age,
                phone:Encryptphone,
                profileImage:req.files.attachment[0].path
            }})
        await send_otp({email})
        
        success_response({res,statusCode:201,data:user})
        //return res.status(200).json({message:"added",user})
    }catch(error){
        next(error)
    }
}

// ========================= SignIn =========================
export const signin=async (req,res,next)=>{
    try{
        const {email,password}=req.body
        
        const emailIsExist = await dbService.findOne({model:userModel,filter:{email:email.toLowerCase(),provider:providerEnum.system}})
        if (!emailIsExist){
            return res.status(409).json({message:"this email isn't exist"})
        }else{
            const user= await dbService.findOne({model:userModel,
                filter:{email:email.toLowerCase()}})
            if (await bcrypt.compare(password,user.password)){
                if (user.phone){
                    user.phone = Decrypt(user.phone);
                }
                const tokenId=randomUUID()
                const accessToken =jwt.sign({id:user._id,email:user.email},ACCESS_TOKEN_SEGNITURE,{
                    expiresIn:60*60,
                    audience:"http://localhost:4000",
                    issuer:"http://localhost:3000",
                    //notBefore:30,
                    jwtid:tokenId,
                    noTimestamp:false
                })
                const refreshToken =jwt.sign({id:user._id,email:user.email},REFRESH_TOKEN_SEGNITURE,{
                    expiresIn:60*60,
                    audience:"http://localhost:4000",
                    issuer:"http://localhost:3000",
                    //notBefore:30,
                    jwtid:tokenId,
                    noTimestamp:false
                })

                //return res.status(201).json({message:"hello ",user,accessToken,refreshToken})
                success_response({res,statusCode:201,message:"hello",data:{user,accessToken,refreshToken}})
            }else{
                return res.status(409).json({message:"password dosn't match"}) 
            }
            
        }
    }catch(error){
        next(error)
    }
}

// ========================= RefreshToken =========================
export const refreshToken=async (req,res,next)=>{
    const {authorization}=req.headers
    if(!authorization){
        throw new Error("must be exist refresh token from refreshToken",{cause:400})
    }
    const decodedtoken = jwt.verify(authorization,"refresh_secret")
    if (!decodedtoken){
        throw new Error("invalid refreshToken",{cause:400})
    }
    const user= await dbService.findOne({model:userModel,filter:{_id:decodedtoken.id}})
    
    const accesstoken= jwt.sign({id:user.id,email:user.email},ACCESS_TOKEN_SEGNITURE,{
        expiresIn:60*5,
        audience:"http://localhost:4000",
        issuer:"http://localhost:3000"
    })
    res.status(201).json({message:user,accesstoken})
}

// ========================= ConfirmEmail =========================
export const confirmEmail=async(req,res,next)=>{
    const {email,otp} =req.body
    const user=await dbService.findOne({model:userModel,filter:{email,isConfiremed:{$exists : false}}})
    const redis_otp=await redis_Service.getValue(`otp::${email}`)
    if(!user){
        throw new Error("this email not exist or confirmed",{cause:500})
    }   
    if(compareSync(otp,redis_otp)){
        user.isConfiremed=true
        await user.save()
        await redis_Service.deleteKey(`otp::${email}`)
        //return res.status(200).json({message: "Email confirmed successfully"})
        success_response({res,statusCode:200,message:"Email confirmed successfully",data:user})

    }else{
        throw new Error('incorrect otp')
    }


    
}

// ========================= Import_files =========================
export const import_files=async(req,res,next)=>{
    try{
        const udated=await dbService.update({model:userModel,filter:{_id:req.user.id},newData:{age:23}})
        res.status(200).json({message:"hello",user:req.user})
    }catch(error){
        next(error)
    }
}

// ========================= ShareProfile =========================
export const shareProfile=async(req,res,next)=>{
    const {id}=req.params
    let user=await dbService.findById({model:userModel,id,options:{password:0}})//.select("-password")
    if(!user){
        throw new Error("dosn't exist user have this id",{cause:400})
    }
    user.phone=Decrypt(user.phone)
    res.status(200).json({message:"this user",user})
}

// ========================= GetProfile =========================
export const getProfile=async (req,res,next)=>{
    try{
        res.status(200).json({message:"hello",user:req.user})
    }catch(error){
        next(error)
    }
}

// ========================= UpdateProfile =========================
export const updateProfile=async(req,res,next)=>{
    try{
        const {fname,lname,age,phone}=req.body
        let updateQuery={}
        if (fname !== undefined){
            updateQuery.fname=fname
        }
        if (lname !== undefined){
            updateQuery.lname=lname
        }
        if (age !== undefined){
            updateQuery.age=age
        }
        if (phone !== undefined){
            updateQuery.phone= Encrypt( phone )
        }
        const updatedUser=await dbService.update({model:userModel,filter:{_id:req.user.id},newData:updateQuery})
        res.status(200).json({message:"hello",user:updatedUser})
    }catch(error){
        next(error)
    }
}

// ========================= reSendOtp =========================
export const resendOtp= async (req,res,next)=>{

    const {email}=req.body
    const user=await dbService.findOne({model:userModel,filter:{email,isConfiremed:{$exists :false}}})
    if (!user){
        throw new Error("this email not exist or already confirmed",{cause:500})
    } 
    
    
    await send_otp({email})
    //res.status(200).json({message:"otp is sended"})
    success_response({res,statusCode:200,message:"otp is sended"})
}

// ========================= forgetPassword =========================
export const forgetPassword=async(req,res,next)=>{
    const {email}=req.body
    const emailIsExist = await dbService.findOne({model:userModel,
            filter:{email,isconfirmed:true}
        })
        if(!emailIsExist){
            throw new Error('this email is already exist',{cause:400}) 
        }
    await send_otp({email,isconfirmed:true})
    res.status(200).json({message:'sended otp'})
}

// ========================= resetPassword =========================
export const resetPassword=async(req,res,next)=>{
    const {email,otp,new_password,c_new_password}=req.body
    const code= await redis_Service.getValue(`otp::${email}`)
    if (!code) {
    throw new Error("OTP expired or not found")}
    if (new_password !== c_new_password) {
    throw new Error("passwords do not match")}
    if (compareSync(otp,code)){
        const user =await dbService.update({model:userModel,filter:{email,isconfirmed:true},newData:{password:hashSync(new_password,12),changeCredentialAt:new Date()}})
        await user.save()
        await redis_Service.deleteKey(`otp::${email}`)
        return res.status(200).json({message: "password reset successfully"})
    }else{
     throw new Error("otp do not match")}   
    }

// ========================= UpdatePassword =========================
export const updatePassword=async(req,res,next)=>{
    try{
        const {old_password,new_password,c_new_password}=req.body
        const user=await dbService.findById({model:userModel,id:req.user.id})
        if(new_password !== c_new_password){
            throw new Error("new password and confirm new password dosn't match",{cause:400})
        }
        const verifiedPassword=await bcrypt.compare(old_password,user.password)
        if(!verifiedPassword){
            throw new Error("invalid old password",{cause:400})
        }
        const hashpassword=await bcrypt.hash(new_password,SALT_ROUNDS)
        const updatedUser=await dbService.update({model:userModel,filter:{_id:req.user.id},newData:{password:hashpassword,changeCredentialAt:new Date()}})
        
        res.status(200).json({message:"hello",user:updatedUser})
    }catch(error){
        next(error)
    }
}

// ========================= Logout =========================
export const logout =async(req,res,next)=>{
    const {flag}=req.query
    if(flag == "All"){
        req.user.changeCredentialAt=new Date()
        await req.user.save()
        await redis_Service.deleteKey(await redis_Service.keys(`revokeToken::${req.user.id}*`))
        res.status(200).json({message:'logout from all devices'})         
    }else{
            await redis_Service.setKeyValue({
                key:`revokeToken::${req.user.id}::${req.decoded.jti}`,
                value:req.decoded.jti,
                ttl:req.decoded.exp - Math.floor((Date.now() / 1000))
            })
        res.status(200).json({message:"logout from this device"})

    }
    
}










