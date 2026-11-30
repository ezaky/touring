
import { Request as ExpressRequest } from "express";
import { ControllerContext } from "../whiz/controllers/ControllerDefs";
import * as _ from "lodash-es";

const SubscriptionEntityType = "touring.fanSubscription";

export default class AddSubscriptionController {
    async handlePost(req: ExpressRequest, context: ControllerContext) {
        const params = context.requestParams;
        if (!params.performerId || !params.email || !params.placeId) {
            throw new Error("Invalid params");
        }
        if (await this._checkAlreadyExists(params, context)) {
            return;
        }
        await context.db.create({
            entityTypeId: SubscriptionEntityType,
            entity: {
                performer_id: params.performerId,
                fan_email: params.email,
                place_id: params.placeId,
                fan_lang: params.lang
            }
        }, context);
    }
    private async _checkAlreadyExists(params, context: ControllerContext) {
        const entity = (await context.db.findOne({
            entityTypeId: SubscriptionEntityType,
            criteria: {
                performer_id: params.performerId,
                fan_email: params.email,
                place_id: params.placeId
            },
            fields: ["id"]
        }, context)).data;
        return !!entity;
    }
}