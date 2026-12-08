import { Operator } from "shared/pepits/entities/Operator";
import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import * as _ from "lodash-es";

const PerformerEntityType = "touring.performer";

export default class ServerPerformerUtil {
    static async getUniqueSlug(name: string, context: ControllerContext): Promise<string> {
        const slug = ServerPerformerUtil.getSlugForName(name)
        const {data} = await context.db.find({
            entityTypeId: PerformerEntityType,
            fields: ["slug"],
            criteria: {slug: {[Operator.Like]: `${slug}*`}}
        }, context);
        const existingSlugs = new Set(_.map(data, "slug"));
        if (!existingSlugs.has(slug)) {
            return slug;
        }
        let counter = 2;
        while (existingSlugs.has(`${slug}-${counter}`)) {
            counter++;
        }
        return `${slug}-${counter}`;
    }
    static getSlugForName(name: string): string {
        return name
            .normalize("NFKD")                   // Split accented characters into base + diacritic
            .replace(/[\u0300-\u036f]/g, "")     // Remove diacritical marks (é -> e, ç -> c)
            .toLowerCase()
            .replace(/&/g, " and ")              // Preserve "&" cleanly as "and"
            .replace(/[^a-z0-9]+/g, "-")         // Replace any non-alphanumeric sequence with "-"
            .replace(/^-+|-+$/g, "");            // Trim leading and trailing hyphens
    }
}