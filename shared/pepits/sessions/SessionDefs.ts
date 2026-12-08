import UserRole from "../../pepits/tenants/UserRole";
import {PepitsPlugin} from "../plugins/PluginDefs";

export interface SessionUserData {
    userEmail: string,
    sessionToken: string,
    tenantId: string,
    role: UserRole
}
export interface SessionInitData {
    plugins: PepitsPlugin[],
    userData: SessionUserData,
    isDev: boolean,
    configProps?: {[key: string]: any}
}
export const UnauthorizedStatus = 401;
