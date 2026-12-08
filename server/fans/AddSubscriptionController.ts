
import { Request as ExpressRequest } from "express";
import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import * as _ from "lodash-es";
import EnvUtil from "../pepits/util/EnvUtil";
import EmailSender, { EmailSenderType } from "../app/EmailSender";
import { ServerAppConst } from "../app/ServerAppDefs";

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
        const entity = {
            performer_id: params.performerId,
            fan_email: params.email,
            place_id: params.placeId,
            fan_lang: params.lang
        }
        await context.db.create({
            entityTypeId: SubscriptionEntityType,
            entity
        }, context);
        if (EnvUtil.isProduction()) {
            new EmailSender().send({
                resendOptions: {
                    subject: "Fan Subscription",
                    to: [ServerAppConst.adminEmail]
                },
                text: `The following subscription has been created:\n\n${JSON.stringify(entity)}`,
                senderType: EmailSenderType.Admin,
                isPlainText: true
            });
        }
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