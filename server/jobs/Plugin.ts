import { WhizPlugin, InitializerExtension, PluginConst} from "shared/whiz/plugins/PluginDefs";
import { AppConst } from "shared/app/AppDefs";
import { ServerInitializersPointId } from "../whiz/plugins/ServerPluginDefs.js";

const Plugin:WhizPlugin = {
    id: "gem.jobs",

    extensionPoints: [
      {
         id: AppConst.jobHandlersPointId,
         target: PluginConst.serverPluginTarget
      }
    ],

    extensions: [
        <InitializerExtension> {
            pointId: ServerInitializersPointId,
            id: "gem.jobsManager",
            module: () => import("./JobsManager.js") 
        }
    ]
 }
 export default Plugin;
