import Router from "express"
import { validation } from "../../common/middleware/validation.js"
import { readystorage } from "../../common/middleware/multer.js"
import { Multer_enum } from "../../common/enum/multer.enum.js"
import * as MS from "./message.service.js";
import { creatMessageSchema } from "./message.validation.js";
import { authentication } from "../../common/middleware/authentcation.js";

const messageRouter=Router({mergeParams:true,strict:true,caseSensitive:true})


messageRouter.post('/create-message',
    readystorage({customPath:"messages",customTypes:Multer_enum.images}).array([
        {
        name:"attachments"
        ,maxCount:2},
        {
        name:"attachment"
        ,maxCount:1}
    ]),validation(creatMessageSchema),MS.createMesaage)

messageRouter.get("/message-of",authentication,MS.getMessagesOfUser)

messageRouter.get("/get-one-message-by-id/:message_id",authentication,MS.getMessagebyId)












export default messageRouter