
import { Request as ExpressRequest } from "express";
import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import * as _ from "lodash-es";

const SubscriptionEntityType = "touring.fanSubscription";

export default class UnsubscribeController {
    async handlePost(req: ExpressRequest, context: ControllerContext) {
        const params = context.requestParams;
        if (!params.performerId || !params.email) {
            throw new Error("Invalid params");
        }
        await context.db.delete({
            entityTypeId: SubscriptionEntityType,
            criteria: {
                fan_email: params.email,
                performer_id: params.performerId
            }
        }, context);
    }
}