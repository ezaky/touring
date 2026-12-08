import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import ControllersManager from "../pepits/controllers/ControllersManager";
import { ControllersPointId } from "../pepits/plugins/ServerPluginDefs";
import { Request as ExpressRequest } from "express";
import { CloudTasksClient } from '@google-cloud/tasks';
import { CloudSchedulerClient } from '@google-cloud/scheduler';
import CronExpressionParser from 'cron-parser';
import PluginsManager from "shared/pepits/plugins/PluginsManager";
import { AppConst, JobHandlerExtension } from "shared/app/AppDefs";
import ModuleLoader from "shared/pepits/plugins/ModuleLoader";
import JobHandler from "./JobHandler";
import ServerUtil from "../pepits/server/ServerUtil";
import logger from "../pepits/server/Logger";
import EnvUtil from "../pepits/util/EnvUtil";
import { GcpConfig } from "../gcp/GcpDefs";

const SchedulerUri = "/api/jobs";
const CronTimeZone = "America/New_York";
const CronSecret = process.env.CLOUD_SCHEDULER_CRON_SECRET;
const DevNameSuffix = "-dev";

export interface ScheduleTaskParams {
    cloudTasksQueueName: string,
    // the pepits.jobHandlers extension id
    handlerId: string;
    seconds: number;
    // params passed to JobHandler.execute 
    handlerParams?: any
}
export interface CreateJobParams {
    jobName: string,
    // the pepits.jobHandlers extension id
    handlerId: string;
    cronExpression: string,
    timeZone?: string,
    // params passed to JobHandler.execute 
    handlerParams?: any,
    env?: string
}
interface CloudJobParams {
    handlerId: string,
    isJob: boolean,
    handlerParams: any
}
class JobsManager {
    private _cloudTasksClient: CloudTasksClient;
    private _cloudSchedulerClient: CloudSchedulerClient;

    initialize() {
        for (let extension of PluginsManager.getExtensions<JobHandlerExtension>(AppConst.jobHandlersPointId)) {
            ControllersManager.addController({
                pointId: ControllersPointId,
                id: `pepits.jobsScheduler`,
                module:  {func: this._handleRequest},
                url: `${SchedulerUri}/${extension.uri}`,
                method: "Post",
                isPublic: true
            });
        }
        this._cloudTasksClient = new CloudTasksClient();
        this._cloudSchedulerClient = new CloudSchedulerClient();
    }
    async scheduleTask(params: ScheduleTaskParams) {
        const cloudJobParams: CloudJobParams = {
            isJob: false,
            handlerId: params.handlerId,
            handlerParams: params.handlerParams
        }
        let queueName = params.cloudTasksQueueName;
        if (EnvUtil.isDev()) {
            queueName += DevNameSuffix;
        }
        const extension = PluginsManager.getExtension<JobHandlerExtension>(params.handlerId);
        const parent = this._cloudTasksClient.queuePath(GcpConfig.projectId, GcpConfig.locationLower, queueName);
        await this._cloudTasksClient.createTask({
            parent: parent,
            task: {
                httpRequest: {
                    httpMethod: 'POST',
                    url: `${ServerUtil.getServerBaseUrl()}${SchedulerUri}/${extension.uri}`,
                    headers: { 'Content-Type': 'application/json' },
                    body: Buffer.from(JSON.stringify(cloudJobParams)).toString('base64'),
                },
                scheduleTime: {
                    seconds: Math.floor(Date.now() / 1000) + params.seconds
                }
            }
        });
    }
    async createJob(params: CreateJobParams) {
        const parent = this._cloudSchedulerClient.locationPath(GcpConfig.projectId, GcpConfig.locationLower);
        const fullJobName = this._cloudSchedulerClient.jobPath(GcpConfig.projectId, GcpConfig.locationLower, params.jobName);
        const cloudJobParams: CloudJobParams = {
            isJob: true,
            handlerId: params.handlerId,
            handlerParams: params.handlerParams
        }
        const extension = PluginsManager.getExtension<JobHandlerExtension>(params.handlerId);
        try {
            await this._cloudSchedulerClient.createJob({
                parent: parent,
                job: {
                    name: fullJobName,
                    schedule: params.cronExpression,
                    timeZone: params.timeZone || CronTimeZone,
                    httpTarget: {
                        uri: `${ServerUtil.getServerBaseUrl(params.env)}${SchedulerUri}/${extension.uri}`,
                        httpMethod: "POST",
                        headers: {
                            'Content-Type': 'application/json',
                            'X-Cron-Secret': CronSecret,
                    },
                    body: Buffer.from(JSON.stringify(cloudJobParams)).toString('base64'),
                }
            }});
            logger.info(`Created job: ${params.jobName}`);
        } catch (error) {
            // 6 = ALREADY_EXISTS in GCP gRPC error codes
            if (error.code === 6) { 
                logger.warn(`Job ${params.jobName} was not created because it already exists`);
            }
        }
    }
    async deleteJob(jobName) {
        const fullName = this._cloudSchedulerClient.jobPath(GcpConfig.projectId, GcpConfig.locationLower, jobName);
        try {
            await this._cloudSchedulerClient.deleteJob({name: fullName});
            logger.info(`Deleted GDrive sync scheduler: ${jobName}`);
        } catch (error) {
            logger.error({err: error}, `Error while deleting GDrive sync scheduler: ${jobName}`);
        }
    }
    getNextSyncDate(cronExpression) {
        const interval = CronExpressionParser.parse(cronExpression, {
            tz: CronTimeZone
        });
        return interval.next().toDate().getTime();
    }
    private _handleRequest = async(req: ExpressRequest, context: ControllerContext) => {
        const cloudJobParams: CloudJobParams = req.body;
        if (!cloudJobParams.handlerId) {
            throw {httpStatus: 401};
        }
        if (cloudJobParams.isJob) {
            const authHeader = req.headers["x-cron-secret"];
            if (authHeader !== CronSecret) {
                throw {httpStatus: 401};
            }
        }
        const extension = PluginsManager.getExtension<JobHandlerExtension>(cloudJobParams.handlerId);
        if (!extension) {
            throw {httpStatus: 401};
        }
        // logger.debug(`JobsManager._handleRequest: params=${JSON.stringify(cloudJobParams)}; extension=${JSON.stringify(extension)}`);
        let handler: JobHandler = new (await ModuleLoader.load(extension.module));
        return handler.run(cloudJobParams.handlerParams);
    }
}
const instance = new JobsManager();
export default instance;