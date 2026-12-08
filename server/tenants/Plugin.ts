import { PepitsPlugin } from "shared/pepits/plugins/PluginDefs"
import { ControllerExtension, ControllersPointId } from "../pepits/plugins/ServerPluginDefs.js";

const Plugin:PepitsPlugin = {
    id: "pepits.tenants",

    extensions: [
        <ControllerExtension> {
            pointId: ControllersPointId,
            id: "pepits.tenants.customer_message_sender",
            url: "/pepits/tenants/send-customer-message",
            module: () => import("./CustomerMessageSenderController.js"), 
            method: "Post",
            dbConnection: true
        }
    ]
 }
 export default Plugin;
