import { ControllerContext } from "../whiz/controllers/ControllerDefs";
import DbManager from "../whiz/entities/DbManager";
import * as _ from "lodash-es";
import JobHandler from "../jobs/JobHandler";
import { Operator } from "shared/whiz/entities/Operator";
import logger from "../whiz/server/Logger";

const TenantStateEntityType = "whiz.tenantState";

export default class ExpiredStatesMonitor implements JobHandler {
    async run(params) {
        const respone = await DbManager.getDb().invokeWithConnection({bypassTenantIdCriteria: true}, (context: ControllerContext) => {
            return context.db.delete({
                entityTypeId: TenantStateEntityType,
                criteria: {"expires_at": {[Operator.LT]: Date.now()}}
            }, context);
        });
        logger.info(`ExpiredStatesMonitor: ${respone.affectedCount} deleted`);
    }
}
