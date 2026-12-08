import { PersistQuery } from "../pepits/entities/Query";
import * as _ from "lodash-es";
import EntitiesDataHandler from "../pepits/entities/EntitiesDataHandler";
import { CreateQueryResult } from "shared/pepits/entities/QueryDefs";
import EmailSender, { EmailSenderType } from "../app/EmailSender";
import { ServerAppConst } from "../app/ServerAppDefs";
import EnvUtil from "../pepits/util/EnvUtil";

export default class TourStopsDataHandler extends EntitiesDataHandler {
    async postCreate(result: CreateQueryResult, query: PersistQuery) {
        if (EnvUtil.isProduction()) {
            new EmailSender().send({
                resendOptions: {
                    subject: "TourStop Created",
                    to: [ServerAppConst.adminEmail]
                },
                text: `TourStop Created:\n\n${JSON.stringify(query.getEntity())}`,
                senderType: EmailSenderType.Admin,
                isPlainText: true
            });
        }
    }
}