
import { Request as ExpressRequest } from "express";
import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import * as _ from "lodash-es";
import ServerPerformerUtil from "./ServerPerformerUtil";
import ServerUtil from "../pepits/server/ServerUtil";

export default class PreviewUrlController {
    async handleGet(req: ExpressRequest, context: ControllerContext) {
        const params = context.requestParams;
        if (!params.name) {
            throw new Error("Invalid params");
        }
        const slug = await ServerPerformerUtil.getUniqueSlug(params.name, context);
        return {url: `${ServerUtil.getWebBaseUrl()}/${slug}`}
    }
}