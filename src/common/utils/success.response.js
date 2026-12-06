export const success_response=({res,statusCode,message="Done",data=undefined})=>{
    return res.status(statusCode).json({message,data})

}