import { WhizPlugin } from "shared/whiz/plugins/PluginDefs"
import { ControllerExtension, ControllersPointId } from "../whiz/plugins/ServerPluginDefs.js";

const Plugin:WhizPlugin = {
    id: "gem.tenants",

    extensions: [
        <ControllerExtension> {
            pointId: ControllersPointId,
            id: "gem.tenants.customer_message_sender",
            url: "/gem/tenants/send-customer-message",
            module: () => import("./CustomerMessageSenderController.js"), 
            method: "Post",
            dbConnection: true
        }
    ]
 }
 export default Plugin;
