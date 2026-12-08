import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import DbManager from "../pepits/entities/DbManager";

const PerformerEntityType = "touring.performer";

export default class RequestPathHandler {
    async isSupportedPath(path: string): Promise<boolean> {
        const slug = path.substring(1);
        return DbManager.getDb().invokeWithConnection({}, async (context: ControllerContext) => {
            const performer = (await context.db.findOne({
                entityTypeId: PerformerEntityType,
                criteria: {slug},
                fields: ["id"]
            }, context)).data;
            return !!performer;
        })
    }
}