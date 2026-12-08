import { Entity } from "shared/pepits/entities/QueryDefs";
import QueryCommand from "../pepits/entities/QueryCommand";
import { Operator } from "shared/pepits/entities/Operator";
import GeoUtil from "../pepits/util/GeoUtil";

const TourStopEntityType = "touring.tourStop";

export default class PerformerUtil {
    static async queryTourStops(performerId): Promise<Entity[]> {
        const today = new Date();
        const todayStr = `${today.getFullYear()}-${today.getMonth()+1}-${today.getDate()}`
        const command = new QueryCommand({
            querySpec: {
                entityTypeId: TourStopEntityType,
                criteria: {
                    performer_id: performerId,
                    end_date: {[Operator.GEq]: todayStr}
                },
                fields: ["id", "start_date", "end_date", "place.name", "place.country_code", "place.country_name", "place.usa_state"],
                orderBy: [{field: "start_date"}]
            }
        });
        return (await command.execute()).data;
    }
    static renderPlace(place: Entity) {
        let name = place.name;
        if (place.usa_state) {
            name += `, ${place.usa_state}`;
        }
        if (place.country_code.toLowerCase() !== GeoUtil.getBrowserCountryCode()?.toLowerCase()) {
            name += ` - ${place.country_name}`;
        }
        return name;
    }
}