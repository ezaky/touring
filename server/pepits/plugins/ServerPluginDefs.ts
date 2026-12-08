/*
 * Copyright (C) 2024 - Essam Zaky, All rights reserved.
 */

import {Extension, ControllerMethod, ModuleSpec}  from "shared/pepits/plugins/PluginDefs";

export const ControllersPointId = "pepits.server.controllers";
export interface ControllerExtension extends Extension {
    pointId: "pepits.server.controllers",
    module: ModuleSpec | {func},
    url: string,
    method: ControllerMethod | ControllerMethod[],
    isPublic?: boolean,
    // populated for the controller extensions auto created for entity types 
    entityTypeId?: string,
    dbConnection?: true | {readonly: boolean},
    instanceProps?: {[key: string]: any},
    needsRawBody?: true
}
export interface ControllerProps {
    extension: ControllerExtension
}
export const DbPointId = "pepits.server.databases";
export interface DbOptions {
    uri?: string,

    database?: string,
    host?: string,
    port?: number,
    socketPath?: string,
    user?: string,
    password?: string,
    
    poolSize?: number
}
export interface DbExtension extends Extension {
    pointId: "pepits.server.databases",
    module: ModuleSpec,
    label: string,
    /**
     * The default db is used for entity types that do not specify dbId
     */
    isDefault?: boolean,
    /**
     * The db used to retrieve the tables/columns metadata for entity types that do not specify dbId
     */
    isDefaultMetadataDb?: boolean;
    dbOptions: DbOptions
}
export const LoginProvidersPointId = "pepits.server.loginProviders";
export interface LoginProviderExtension extends Extension {
    pointId: "pepits.server.loginProviders",
    module: ModuleSpec
}
export interface SoftDeleteOptions {
    /**
     * The field name indicating whether an entity is deleted
     */
    fieldName: string,
    /**
     * The field value indicating an entity is deleted
     */
    deletedFieldValue: string|number|boolean
}
export interface SqlDbExtension extends DbExtension {
    softDelete?: SoftDeleteOptions
}
export const EntitiesDataHandlerPointId = "pepits.server.entitiesDataHandlers";
export interface EntitiesDataHandlerExtension extends Extension {
    module: ModuleSpec,
    entityTypeIds: string[] | "*"
}

export const ServerInitializersPointId = "pepits.server.initializers";

export const RequestPathHandlerPointId = "pepits.server.requestPathHandler";
export interface RequestPathHandlerExtension extends Extension {
    module: ModuleSpec
}

export * from "shared/pepits/plugins/PluginDefs";