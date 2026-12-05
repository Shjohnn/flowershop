import { shapeIntoMongooseObjectId } from "../libs/config";
import { OrderStatus } from "../libs/enums/order.enum";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { Member } from "../libs/types/member";
import { Order, OrderInquiry, OrderItemInput, OrderUpdateInput } from "../libs/types/order";
import OrderModel from "../schema/Order.model";
import OrderItemModel from "../schema/OrderItem.model";
import { ObjectId } from "mongoose";
import MemberService from "./Member.service";

class OrderService {
    private readonly orderModel;
    private readonly orderItemModel;
    private readonly memberService;

    constructor() {
        this.orderModel = OrderModel;
        this.orderItemModel = OrderItemModel;
        this.memberService = new MemberService
    }

    public async createOrder(member:Member, input:OrderItemInput[]): Promise<Order> {
        const memberId = shapeIntoMongooseObjectId(member._id);
        const amount = input.reduce((accumulator:number, item:OrderItemInput) => {  
            return accumulator + (item.itemPrice * item.itemQuantity);
        }, 0);
        const delivery = amount<100 ? 5:0;
        console.log("amount, delivery", amount, delivery);

        try {
            const newOrder: Order = await this.orderModel.create({
                orderTotal: amount+delivery,
                orderDelivery: delivery,
                OrderStatus: "PAUSE",
                memberId: memberId,
            });
            const orderId = newOrder._id;
            console.log("orderId", orderId);
            await this.recordOrderItem(orderId, input);
            return newOrder;

            //  todo: Create order items
        }catch(err) {
            console.log("Error in creating order", err);
            throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
        };
    };


    private async recordOrderItem(orderId:ObjectId, input:OrderItemInput[]): Promise<void> {
        const promisedList = input.map(async (item:OrderItemInput) => { //peniding boladi
            item.orderId = orderId;
            item.productId = shapeIntoMongooseObjectId(item.productId);
            await this.orderItemModel.create(item);
            return "INSERTED";
        });
       const orderItemsState = await Promise.all(promisedList);//pending larni kutib turadi va result qaytaradi
       console.log("orderItemsState", orderItemsState);
    };


    public async getMyOrders(member:Member, inquiry:OrderInquiry): Promise<Order[]> {
        const memberId = shapeIntoMongooseObjectId(member._id);
        const matches = {memberId: memberId,  orderStatus: inquiry.orderStatus };
        const result = await this.orderModel.aggregate([
            {$match:matches},
            {$sort: {updatedAt: -1}},
            {$skip: (inquiry.page-1)*inquiry.limit},
            {$limit: inquiry.limit},
            {$lookup: {
                from: "orderItems", //malumotlar qayerdan keladi
                localField: "_id", //order model dagi _id
                foreignField: "orderId", //orderItem model dagi orderId
                as: "orderItems" //orderItems degan arrayga joylashtiradi  , 
                                //  interface Order da orderItems degan array qoshiladi
            }},
            {$lookup: {
                from: "products", //malumotlar qayerdan keladi
                localField: "orderItems.productId", //orderItem model dagi productId
                foreignField: "_id", //product model dagi _id
                as: "productData"
            }},
        ]).exec();
        if (!result ) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
        return result;
    };

    public async updateOrder(member:Member, input:OrderUpdateInput): Promise<Order> {
        const memberId = shapeIntoMongooseObjectId(member._id);
        const orderId = shapeIntoMongooseObjectId(input.orderId);
        const orderStatus = input.orderStatus;

        const result = await this.orderModel.findOneAndUpdate(
            {  memberId: memberId , _id: orderId,}, //filter
            { orderStatus: orderStatus }, //update
            { new: true } //option
        ).exec();
        if (!result ) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

        //orderStatus PAUSE => PROCESS  bolsa  member point = ++
        if (orderStatus === OrderStatus.PROCESS) {
            await this.memberService.addUserPoint(member, 1);
        }
        return result;

    }

};
export default  OrderService;