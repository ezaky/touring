import { Request as ExpressRequest } from "express";
import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import * as _ from "lodash-es";
import GeoImporter from "./GeoImporter";
import FansNotifier from "../fans/FansNotifier";
import CloudController from "../cloud/CloudController";


export default class TestController {
    async handlePost(req: ExpressRequest, context: ControllerContext) {
        await new CloudController().handlePost(req, context);
        
        // await new FansNotifier().run({});
        
        // await new GeoImporter().import(context);
    }
}
