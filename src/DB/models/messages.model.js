import mongoose, { Mongoose } from "mongoose";

const messageSchema= new mongoose.Schema ({
    content:{
        type:String,
        required: function(){
            return this.attachemnts?.length?false:true
        },
        trim:true
    },
    attachemnts:[String],
    resivreId:
    {
        type:mongoose.Types.ObjectId,
        ref:"user",
        required:true
    },
    senderId:
    {
        type:mongoose.Types.ObjectId || "anonymus",
        ref:"user"
    }
    
},{timestamps:true,
            strict:true,
            strictQuery:true,
            toJSon:{virtuals:true},
            toObject:{virtuals:true}
        } )


export const messageModel=mongoose.model("messageModel",messageSchema)