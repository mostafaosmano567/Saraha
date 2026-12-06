import Router from "express";
import * as US from "./user.service.js";
import { authentication } from "../../common/middleware/authentcation.js";
import { authorization } from "../../common/middleware/authorization.js";
import { userEnum } from "../../common/enum/user.enum.js";
import { validation } from "../../common/middleware/validation.js";
import { forgetPasswordSchema, refreshTokenSchema, resetPasswordSchema, shareProfileSchema, updatePasswordSchema, updateProfileSchema, userValidationSchemaSignin, userValidationSchemaSignup } from "./user.validation.js";
import { readystorage } from "../../common/middleware/multer.js";
import { Multer_enum } from "../../common/enum/multer.enum.js";
import messageRouter from "../messages/message.controller.js";

export const userRouter = Router({strict:true,caseSensitive:true});

userRouter.use("/:userId/messages",messageRouter)


userRouter.post('/signup',
    readystorage({customPath:"users",customTypes:Multer_enum.images}).fields([
        {
        name:"attachments"
        ,maxCount:2},
        {
        name:"attachment"
        ,maxCount:1}
    ]),validation(userValidationSchemaSignup),US.signup)


userRouter.post('/signin',validation(userValidationSchemaSignin),US.signin)

userRouter.get('/profile',authentication,authorization(Object.values(userEnum)),US.getProfile)

userRouter.get('/profile/share/:id',validation(shareProfileSchema),US.shareProfile)

userRouter.get('/refreshToken',validation(refreshTokenSchema),US.refreshToken)

userRouter.get('/profile/import_photos',authentication,authorization(Object.values(userEnum)),US.import_files)

userRouter.patch("/profile/update",authentication,authorization(Object.values(userEnum)),validation(updateProfileSchema),US.updateProfile)

userRouter.post("/resend-otp",US.resendOtp)

userRouter.post("/confirm-email",US.confirmEmail)

userRouter.post("/forget-password",validation(forgetPasswordSchema),US.forgetPassword)

userRouter.post("/reset-password",validation(resetPasswordSchema),US.resetPassword)

userRouter.patch("/profile/update-password",authentication,authorization(Object.values(userEnum)),validation(updatePasswordSchema),US.updatePassword)

userRouter.patch('/profile/logout',authentication,authorization(Object.values(userEnum)),US.logout)

userRouter.post('/signUp/gmail',US.signupWithGmail)


