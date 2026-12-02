
import { Request as ExpressRequest } from "express";
import { ControllerContext } from "../whiz/controllers/ControllerDefs";
import * as _ from "lodash-es";
import PerformerUtil from "./PerformerUtil";
import ServerUtil from "../whiz/server/ServerUtil";

export default class PreviewUrlController {
    async handleGet(req: ExpressRequest, context: ControllerContext) {
        const params = context.requestParams;
        if (!params.name) {
            throw new Error("Invalid params");
        }
        const slug = await PerformerUtil.getUniqueSlug(params.name, context);
        return {url: `${ServerUtil.getWebBaseUrl()}/${slug}`}
    }
}