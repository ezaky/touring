import { PepitsPlugin, PluginConst, PageExtension, EntityTypeExtension, EntityTypesPointId} from "shared/pepits/plugins/PluginDefs";
import { ControllerExtension, ControllersPointId } from "../pepits/plugins/ServerPluginDefs.js";
import { AppConst, JobHandlerExtension } from "shared/app/AppDefs.js";
import { EntityRelationType } from "shared/pepits/entities/EntityRelationField.js";

const Plugin:PepitsPlugin = {
    id: "touring.fans",
    extensions: [
      <EntityTypeExtension> {
            pointId: EntityTypesPointId,
            id: "touring.fanSubscription",
            tableName: "fan_subscriptions",
            controllerUrl: "/touring/fan-subscriptions",
            isPublic: true,
            fields: [
                {name: "id"},
                {name: "fan_email"},
                {name: "fan_lang"},
                {name: "performer_id"},
                {name: "place_id"},
                {name: "notified"},
                {name: "active_status"}
            ],
            relationFields: [{
                name: "place",
                entityTypeId: "touring.geoPlace",
                type: EntityRelationType.ManyToOne,
                sourceIdField: "place_id",
                targetIdField: "id"
            }],
            isSoftDelete: true
        },

        <ControllerExtension> {
            pointId: ControllersPointId,
            id: "touring.fans.add_fan",
            url: "/touring/fans/add-subscription",
            module: () => import("./AddSubscriptionController.js"), 
            method: "Post",
            dbConnection: true,
            isPublic: true
        },
        <ControllerExtension> {
            pointId: ControllersPointId,
            id: "touring.fans.unsubscribe",
            url: "/touring/fans/unsubscribe",
            module: () => import("./UnsubscribeController.js"), 
            method: "Post",
            dbConnection: true,
            isPublic: true
        },

        <JobHandlerExtension> {
            pointId: AppConst.jobHandlersPointId,
            id: "touring.fans.notifier",
            module: () => import("./FansNotifier.js"),
            uri:"touring/fans-notifier"
        },

        <PageExtension> {
            pointId: PluginConst.rootPagesPointId,
            id: "touring.rootPages.fan_page",
            componentKey: "fans/FanPage"
        }
    ]
 }
 export default Plugin;
