import { PepitsPlugin, PluginConst, PageExtension, EntityTypeExtension, EntityTypesPointId, UnhostedPagesPointId} from "shared/pepits/plugins/PluginDefs";
import { ControllerExtension, ControllersPointId } from "../pepits/plugins/ServerPluginDefs.js";
import { EntityRelationType } from "shared/pepits/entities/EntityRelationField.js";

const Plugin:PepitsPlugin = {
    id: "touring.performers",

    extensions: [
      <EntityTypeExtension> {
            pointId: EntityTypesPointId,
            id: "touring.performer",
            tableName: "performers",
            controllerUrl: "/touring/performers",
            dataHandler: () => import("./PerformersDataHandler.js"), 
            fields: [
                {name: "id"},
                {name: "name"},
                {name: "email"},
                {name: "password"},
                {name: "bio"},
                {name: "image_bucket_file_name"},
                {name: "fans_email_content"},
                {name: "slug"},

                {name: "$image_url"}
            ]
        },
        <EntityTypeExtension> {
            pointId: EntityTypesPointId,
            id: "touring.tourStop",
            tableName: "tour_stops",
            controllerUrl: "/touring/tour-stops",
            dataHandler: () => import("./TourStopsDataHandler.js"), 
            isPublic: true,
            fields: [
                {name: "id"},
                {name: "performer_id"},
                {name: "place_id"},
                {name: "start_date"},
                {name: "end_date"}
            ],
            relationFields: [{
                name: "place",
                entityTypeId: "touring.geoPlace",
                type: EntityRelationType.ManyToOne,
                sourceIdField: "place_id",
                targetIdField: "id"
            }],
            label: "Date"
        },

        <ControllerExtension> {
            pointId: ControllersPointId,
            id: "touring.performers.new_performer_controller",
            url: "/touring/performers/new",
            module: () => import("./NewPerformerController.js"), 
            method: "Post",
            isPublic: true
        },
        <ControllerExtension> {
            pointId: ControllersPointId,
            id: "touring.performers.preview_slug_controller",
            url: "/touring/performers/preview-url",
            module: () => import("./PreviewUrlController.js"), 
            method: "Get",
            dbConnection: true,
            isPublic: true
        },
        <ControllerExtension> {
            pointId: ControllersPointId,
            id: "touring.performers.performer_public",
            url: "/touring/performer-public",
            module: () => import("./PerformerPublicController.js"), 
            method: "Get",
            dbConnection: true,
            isPublic: true
        },

        <PageExtension> {
            pointId: UnhostedPagesPointId,
            id: "touring.website.new_performer_page",
            componentKey: "website/NewPerformerPage"
        },
        <PageExtension> {
            pointId: PluginConst.rootPagesPointId,
            id: "touring.rootPages.performer_page",
            componentKey: "performers/PerformerPage",
            precedingId: null
        }
    ]
 }
 export default Plugin;
