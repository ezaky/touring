import { Extension, ModuleSpec } from "../pepits/plugins/PluginDefs"

export const AppConst = {
    devWebUrl: "http://localhost:8080",
    productionUrl: "https://www.touring.pepits.app",
    jobHandlersPointId: "pepits.jobHandlers"
}
export interface JobHandlerExtension extends Extension {
    // the class implementing JobHandler
    module?: ModuleSpec,
    // the uri in the Google cloud api url
    uri: string
}
