import {PepitsPlugin, PluginConst, AppsPointId, EntityTypesPointId} from "./plugins/PluginDefs";

const Plugin:PepitsPlugin = {
    id: "pepits-shared",
 
    extensionPoints: [
      {
         id: AppsPointId,
         target: [PluginConst.serverPluginTarget, PluginConst.webPluginTarget]
      },
      {
         id: EntityTypesPointId,
         target: [PluginConst.serverPluginTarget, PluginConst.webPluginTarget]
      }
    ]
 }
 export default Plugin;
