import { WhizPlugin } from "shared/whiz/plugins/PluginDefs"
import { ControllerExtension, ControllersPointId } from "../whiz/plugins/ServerPluginDefs.js";

const Plugin:WhizPlugin = {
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
