import { hashSync } from "bcrypt"
import { generate_otp, sendEmail } from "../../../common/service/send.email.js"
import * as redis_Service from "../../../DB/srevices/redis.service.js"
import { eventEmitter } from "../../../common/utils/events.js"
import { findOne } from "../../../DB/srevices/DB.service.js"
import userModel from "../../../DB/models/user.model.js"

export const send_otp=async({email,isconfirmed=false})=>{
    const ttl_otp= await redis_Service.ttl(`otp::${email}`)
    const maxOtp= await redis_Service.getValue(`otp::max::${email}`)
    const isBlocked=await redis_Service.getValue(`otp::block::${email}`)
    const isBlocked_ttl=await redis_Service.ttl(`otp::block::${email}`) 

    if (isBlocked){
        throw new Error("you are blocked ",{cause:500}) 
    }
    if( ttl_otp > 0){
        throw new Error(`Wait until ${ttl_otp}s`,{cause:500})
    }
   
    if(isBlocked_ttl == -2 && maxOtp >= 3){

        await redis_Service.setKeyValue({
        key:`otp::max::${email}`,
        value:0
        })
        await redis_Service.deleteKey(`otp::block::${email}`)
        }
    if (maxOtp >= 3){
        await redis_Service.setKeyValue({
        key:`otp::block::${email}`,
        value:"true",
        ttl:60*1
        })
        throw new Error("the maximunm number of otp is 3",{cause:500})
    }
    const emailExist = await findOne({model:userModel,filter:{email}})
    if(!emailExist){
        throw new Error("this email is not exist",{cause:500})
    }
    const otp =await generate_otp()
    eventEmitter.emit('confirm_email',async()=>{
        await sendEmail({
                to:email,
                subject:"confirm your email",
                html:`<h1>${otp}</h1>`
            })
        })
    if (!maxOtp){
        await redis_Service.setKeyValue({
        key:`otp::max::${email}`,
                value:0,
                ttl:60*5
            })
    }
    await redis_Service.setKeyValue({
        key:`otp::${email}`,
                value:hashSync(otp,12),
                ttl:60*5
            })
    await redis_Service.incremnt(`otp::max::${email}`)
}


















































/*

            await setKeyValue({
                key:`otp::${email}`,
                value:hashSync(otp,12),
                ttl:60*2
            })
            
            await redis_Service.setKeyValue({
            key:`otp::${email}`,
            value:hashSync(otp,12)
            })
            await redis_Service.setKeyValue({
                key:`otp::max::${email}`,
                value:1,
                ttl:60*5
            })
 */