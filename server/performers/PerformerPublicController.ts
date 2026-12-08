
import { Request as ExpressRequest } from "express";
import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import * as _ from "lodash-es";

const PerformerEntityType = "touring.performer";

export default class PerformerPublicController {
    async handleGet(req: ExpressRequest, context: ControllerContext) {
        const params = context.requestParams;
        if (!params.slug) {
            throw new Error("Invalid params");
        }
        return (await context.db.findOne({
            entityTypeId: PerformerEntityType,
            criteria: {slug: params.slug},
            fields: ["id", "name", "slug", "$image_url", "bio"]
        }, context)).data;
    }
}