import { PepitsPlugin, InitializerExtension, PluginConst} from "shared/pepits/plugins/PluginDefs";
import { AppConst } from "shared/app/AppDefs";
import { ServerInitializersPointId } from "../pepits/plugins/ServerPluginDefs.js";

const Plugin:PepitsPlugin = {
    id: "pepits.jobs",

    extensionPoints: [
      {
         id: AppConst.jobHandlersPointId,
         target: PluginConst.serverPluginTarget
      }
    ],

    extensions: [
        <InitializerExtension> {
            pointId: ServerInitializersPointId,
            id: "pepits.jobsManager",
            module: () => import("./JobsManager.js") 
        }
    ]
 }
 export default Plugin;
