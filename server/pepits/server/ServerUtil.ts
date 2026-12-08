/*
 * Copyright (C) 2024 - Essam Zaky, All rights reserved.
 */

import pathlib from "path";
import EnvUtil from "../util/EnvUtil";
import { AppConst } from "shared/app/AppDefs";

const ServerBaseUrlDev = "https://d677-2a01-cb1c-531-5500-f145-2034-96f6-c6f9.ngrok-free.app";

let _rootPath;

export default class ServerUtil {
    /**
     * Returns the path to the root pepits folder; e.g. /Users/user/dev/pepits
     */
    static getRootPath():string {
        if (!_rootPath) {
            _rootPath = pathlib.resolve(__dirname + "/../../../");
            /*
            let p = __dirname;
            for (;;) {
                p = pathlib.resolve(p + "/../");
                if (fs.existsSync(pathlib.resolve(p, "package.json"))) {
                    // this is the "server" folder, the pepits rootpath is the parent folder
                    _rootPath = pathlib.resolve(p + "/../");
                    break;
                }
            }
            */
        }
        return _rootPath; 
    }
    static getServerBaseUrl(env?: string): string {
        if (env === "production") {
            return AppConst.productionUrl;
        }
        if (env === "development") {
            return ServerBaseUrlDev;
        }
        return EnvUtil.isProduction() ? AppConst.productionUrl : ServerBaseUrlDev;
    }
    static getWebBaseUrl(): string {
        return EnvUtil.isProduction() ? AppConst.productionUrl : AppConst.devWebUrl;
    }
    /**
     * Given a partial path inside the pepits folder, this returns the equivalent absolute path
    */
    static normalizePath(path: string): string {
        return pathlib.join(ServerUtil.getRootPath(), path);
    }
    static normalizeServerPath(path: string): string {        
        return pathlib.join(ServerUtil.getRootPath(), `server/${path}`);
    }
    static normalizeWebPath(path: string): string {
        let webPath = "web";
        if (EnvUtil.isDev()) {
            webPath += "/src";
        }
        return pathlib.join(ServerUtil.getRootPath(), `${webPath}/${path}`);
    }
    /*
    static normalizeWebUrl(uri: string) {
        // the static files are served relative to the web foldder (see express.static in Server.ts)
        let webPath = EnvUtil.isDev() ? "src/" : "/";
        return ServerBaseUrl + "/" + webPath + uri;
    }
    */
    static async fetch(url: string, params: RequestInit, returnJsonResponse = true) {
        const response = await fetch(url, params);
        if (!response.ok) {
            throw new Error(`Failed to fetch url "${url}": ${response.statusText}`, {cause: response});
        }
        return returnJsonResponse ? await response.json() : response;
    }
}