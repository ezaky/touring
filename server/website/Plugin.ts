import { WhizPlugin, PageExtension, EntityTypeExtension, EntityTypesPointId, PluginConst, UnhostedPagesPointId } from "shared/whiz/plugins/PluginDefs"
import FieldType from "shared/whiz/entities/FieldType";

const plugin:WhizPlugin = {
    id: "touring.home",

    extensions: [
        <PageExtension> {
            pointId: PluginConst.rootPagesPointId,
            id: "touring.website.home_page",
            label: "Home",
            componentKey: "website/HomePage"
        },
        <PageExtension> {
            pointId: UnhostedPagesPointId,
            id: "touring.website.unsubscribe_page",
            componentKey: "website/UnsubscribePage"
        }
   ]
 }
 export default plugin;
