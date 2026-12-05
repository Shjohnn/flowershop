import {T} from "../libs/types/common";
import {NextFunction, Request,Response} from "express";
import MemberService from "../models/Member.service";
import { AdminRequest, LoginInput, MemberInput } from "../libs/types/member";
import { MemberType } from "../libs/enums/member.enum";
import Errors, { HttpCode, Message } from "../libs/Errors";

const flowershopController: T = {}
const memberService = new MemberService();

flowershopController.goHome=(req:Request,res:Response) =>{
    try {
        console.log("goHome");
        res.render('home')
        // send/ json/redirect/ end/ render
    } catch(err) {
        console.log("Error goHome", err)
        res.redirect("/admin")
    }
};

flowershopController.getSignup=(req:Request,res:Response) =>{
    try {
        console.log("getSignup");
        res.render("signup")
    } catch(err) {
        console.log("Error goSignup", err)
        res.redirect("/admin")
    }
};

flowershopController.getLogin=(req:Request,res:Response) =>{
    try {
        console.log("getLogin");
        res.render("login")
    } catch(err) {
        console.log("Error goLogin", err)
        res.redirect("/admin")
    }
};

flowershopController.proccesSignup= async(req:AdminRequest,res:Response) =>{
    try {
        console.log("proccesSignup");
        console.log("REQ.BODY:", req.body)
        const file = req.file;
        if (!file) {
            throw new Errors(HttpCode.BAD_REQUEST, Message.SOMETHING_WENT_WRONG);
        }
        const newMember:MemberInput = req.body;
        newMember.memberImage = file?.path.replace(/\\/g,"/");
        newMember.memberType=MemberType.FLOWERSHOP;
        const result = await memberService.proccesSignup(newMember);
        req.session.member  = result;
        req.session.save(function() {
            res.redirect("/admin/product/all");
        });
        } catch(err) {
        console.log(err,"Error proccesSignup");
        const message = err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
        res.send(`<script> alert("${message}"); window.location.replace('/admin/signup') </script>`);
    }
};


flowershopController.proccesLogin=async(req:AdminRequest,res:Response) =>{
    try {
        console.log("proccesLogin");
        console.log("body:", req.body);
        //FORCED ERROR QOYISH
         const input:LoginInput = req.body;
        const result = await memberService.proccesLogin(input);
        
        req.session.member  = result;
        req.session.save(function() {
            res.redirect("/admin/product/all");
        });
    } catch(err) {
        console.log("Error proccesLogin", err);
        const message = err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
        res.send(`<script> alert("${message}"); window.location.replace('/admin/login') </script>`);
    }
};

flowershopController.logout = async(req: AdminRequest, res: Response) =>{
    try{
        console.log("logout")
        req.session.destroy(function(){
            res.redirect("/admin");
        });
    } catch(err){
        console.log("Error, logout", err);
        res.redirect("/admin");
    }
};

flowershopController.getUsers= async (req:Request,res:Response) =>{
    try {
        console.log("getUsers");
        const result = await memberService.getUsers();
        res.render("users", {users:result})
    } catch(err) {
        console.log("Error goLogin", err)
        res.redirect("/admin/login")
    }
}

flowershopController.updateChosenUser= async(req:Request,res:Response) =>{
    try {
        console.log("updateChosenUser");
        const result = await memberService.updateChosenUser(req.body);
        res.status(HttpCode.OK).json({data:result});
    } catch(err) {
        console.log("Error goLogin", err)
        if (err instanceof Errors) res.status(err.code).json({ err}); 
        else res.status(Errors.standard.code).json(Errors.standard);
    }  
},      

flowershopController.checkAuthSession = async(
  req: AdminRequest,
  res: Response
) =>{
  try{
    console.log("checkAuthSession");
    if(req.session?.member) res.send(`<script> alert("${req.session.member.memberNick}") </script>`);
    else res.send(`<script> alert("${Message.NOT_AUTHENTICATED}") </script>`);
  }catch(err){
 console.log("Error, checkAuthSession", err);
 res.send(err);
  }
};
flowershopController.verifyFlowerShop = async(
    req: AdminRequest,
    res: Response, 
    next: NextFunction) =>{
        if(req.session?.member?.memberType === MemberType.FLOWERSHOP){
            req.member = req.session.member;
            next();
        }else{const message =Message.NOT_AUTHENTICATED;
        res.send(`<script> alert("${message}"); window.location.replace('/admin/login') </script>`);
        
    };     
}; 



export default flowershopController;
