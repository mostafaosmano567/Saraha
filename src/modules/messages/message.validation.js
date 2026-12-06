import joi from "joi"
import { generalrules } from "../../common/utils/General.Rules.js"

export const creatMessageSchema={
    body:joi.object({
        content:joi.string().required(),
        resivreId:generalrules.id.required(),
        senderId:generalrules.id.optional()
    }),
    files:joi.array().items(generalrules.file)
}