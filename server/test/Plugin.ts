import { PepitsPlugin, PageExtension, PluginConst } from "shared/pepits/plugins/PluginDefs"
import { ControllerExtension, ControllersPointId } from "../pepits/plugins/ServerPluginDefs.js";
import EnvUtil from "../pepits/util/EnvUtil.js";

const plugin:PepitsPlugin = {
    id: "touring.test",

    extensions: [
        <ControllerExtension> {
            enabled: EnvUtil.isDev(),
            pointId: ControllersPointId,
            id: "touring.test_controller",
            url: "/touring/test",
            module: () => import("./TestController.js"),
            method: "Post",
            dbConnection: true
        },
        <PageExtension> {
            enabled: EnvUtil.isDev(),
            pointId: PluginConst.rootPagesPointId,
            id: "touring.rootPages.test_page",
            label: "Test",
            componentKey: "test/TestPage",
            icon: "eye"
        }
   ]
 }
 export default plugin;
