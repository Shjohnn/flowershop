import express  from "express";
const routerAdmin = express.Router();
import flowershopController from "./controllers/flowershop.controller";
import productController from "./controllers/product.controller";
import makeUploader from "./libs/utils/uploader";


//resturant
routerAdmin.get('/',flowershopController.goHome ) ;


routerAdmin
    .get('/login', flowershopController.getLogin)
    .post('/login', flowershopController.proccesLogin);

routerAdmin
    .get('/signup', flowershopController.getSignup)
    .post('/signup',makeUploader("members").single('memberImage'), flowershopController.proccesSignup);

routerAdmin.get("/logout", flowershopController.logout);
routerAdmin.get("/check-me", flowershopController.checkAuthSession);
    
//product
 routerAdmin.get(
    "/product/all", 
    flowershopController.verifyFlowerShop,
    productController.getAllProducts
);
 routerAdmin.post(
    "/product/create", 
    flowershopController.verifyFlowerShop,
    // uploadProductImage.single('productImage'),
    makeUploader("products").array('productImages', 5),
    productController.createNewProduct);

 routerAdmin.post("/product/:id", 
    flowershopController.verifyFlowerShop,
    productController.updateChosenProduct);



//user
routerAdmin.get("/user/all", flowershopController.verifyFlowerShop,flowershopController.getUsers)
routerAdmin.post("/user/edit", flowershopController.verifyFlowerShop,flowershopController.updateChosenUser)

export default routerAdmin;