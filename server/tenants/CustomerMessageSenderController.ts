import EmailSender, { EmailSenderType } from "../app/EmailSender";
import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import { Request as ExpressRequest } from "express";
import * as _ from "lodash-es";
import { ServerAppConst } from "../app/ServerAppDefs";
import SessionsManager from "../pepits/sessions/SessionsManager";
import CustomerMessageReason from "shared/tenants/CustomerMessageReason";

const SupportSubject = "Support Request";
const CustomerMessageEntityType = "pepits.customerMessage";

export default class CustomerMessageSenderController {
    async handlePost(req: ExpressRequest, context: ControllerContext) {
        const params  = context.requestParams;
        if (!params.message || !params.reason) {
            throw new Error("Invalid params");
        }
        const promises = [
            /*
            context.db.create({
                entityTypeId: CustomerMessageEntityType,
                entity: {
                    reason: params.reason,
                    text: params.message
                }
            }, context),
            */
            new EmailSender().send({
                resendOptions: {
                    subject: params.reason === CustomerMessageReason.Support ? SupportSubject : params.reason,
                    to: [ServerAppConst.supportEmail],
                    replyTo: SessionsManager.requireUserData(context).userEmail
                },
                text: params.message,
                senderType: EmailSenderType.Support,
                isPlainText: true
            })
        ]
        await Promise.all(promises);
    }
}