import { messageModel } from "../../DB/models/messages.model.js"
import userModel from "../../DB/models/user.model.js"
import { create, findById, find, findOne } from "../../DB/srevices/DB.service.js"




export const createMesaage=async(req,res,next)=>{
    const {senderId,resivreId,content,attachments}=req.body
    if (!content && !req.files.length ){
        throw new Error('content is required',500)
    }
    const userIsExist= await findById({model:userModel,id:resivreId})
    if(!userIsExist){
        throw new Error('user not exist',404)
    }
    let urls=[]
    if(req?.files?.length){
        for (const file of req?.files){
            urls.push(file.path)
            
        }
    }
    const message=await create({model:messageModel,data:{
        content,
        attachments,
        resivreId,
        senderId
    }})

    return res.status(201).json({message:'message sended',message})
}

// ========================= getMessagesOfUser =========================
export const getMessagesOfUser= async (req,res,next)=>{
    const {user}= req
    const messages = await find({model:messageModel,filter:{resivreId:user._id}})
    return res.status(200).json({messages})
}


// ========================= getMessagebyId  =========================
export const getMessagebyId= async (req,res,next)=>{
    const {message_id}=req.params
    const {user}= req
    const message = await findOne({model:messageModel,filter:{_id:message_id,resivreId:user.id}})
    return res.status(200).json({message})
}