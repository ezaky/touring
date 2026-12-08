import { ModuleSpec } from "../../shared/pepits/plugins/PluginDefs.js"

const ModuleMap: {[key: string]: ModuleSpec} = {
    "app/MainPage": () => import("./app/MainPage"),
    "app/LoginPage": () => import("./app/LoginPage"),
    "performers/PerformerPage": () => import("./performers/PerformerPage"),
    "performers/TourStopForm": () => import("./performers/TourStopForm"),
    "performers/GeoPlaceFormField": () => import("./performers/GeoPlaceFormField"),
    "fans/FanPage": () => import("./fans/FanPage"),
    "test/TestPage": () => import("./test/TestPage"),
    "website/HomePage": () => import("./website/HomePage"),
    "website/NewPerformerPage": () => import("./website/NewPerformerPage"),
    "website/UnsubscribePage": () => import("./website/UnsubscribePage"),

    "pepits/renderers/DateRenderer": () => import("./pepits/renderers/DateRenderer"),
    "pepits/renderers/BooleanRenderer": () => import("./pepits/renderers/BooleanRenderer"),
    "pepits/renderers/ArrayRenderer": () => import("./pepits/renderers/ArrayRenderer"),
    "pepits/renderers/UrlRenderer": () => import("./pepits/renderers/UrlRenderer"),
    "pepits/entities/EntityCommandsProvider": () => import("./pepits/entities/EntityCommandsProvider"),
    "pepits/entities/EntityForm": () => import("./pepits/entities/EntityForm"),

    "pepits/components/Dialog": () => import("./pepits/components/Dialog"),

    "pepits/forms/Form": () => import("./pepits/forms/Form"),
    "pepits/forms/TextFormField": () => import("./pepits/forms/TextFormField"),
    "pepits/forms/BooleanFormField": () => import("./pepits/forms/BooleanFormField"),
    "pepits/forms/EnumFormField": () => import("./pepits/forms/EnumFormField"),
    "pepits/forms/NumberFormField": () => import("./pepits/forms/NumberFormField"),
    "pepits/forms/DateFormField": () => import("./pepits/forms/DateFormField"),
    "pepits/forms/DateRangeFormField": () => import("./pepits/forms/DateRangeFormField"),
    "pepits/forms/FileFormField": () => import("./pepits/forms/FileFormField"),
    "pepits/forms/EntitiesFormField": () => import("./pepits/forms/EntitiesFormField"),
    "pepits/forms/StaticTextFormField": () => import("./pepits/forms/StaticTextFormField"),
    "pepits/renderers/EnumRenderer": () => import("./pepits/renderers/EnumRenderer")
};

export default ModuleMap;