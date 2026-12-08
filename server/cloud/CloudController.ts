import { Request as ExpressRequest } from "express";
import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import { CloudSchedulerClient } from '@google-cloud/scheduler';
import JobsManager, { CreateJobParams } from "../jobs/JobsManager";
import logger from "../pepits/server/Logger";
import { GcpConfig } from "../gcp/GcpDefs";

const DevNameSuffix = "-dev";

const JobsParams: CreateJobParams[] = [
    {
        jobName: "touring-expired-states",
        handlerId: "touring.expired_states",
        cronExpression: "0 * * * *", // every hour
        handlerParams: {}
    },
    {
        jobName: "touring-notifications",
        handlerId: "touring.fans.notifier",
         // mid-day to minimize range checks errors on servers running on UTC
        cronExpression: "0 12 * * *",
        handlerParams: {}
    }
];

export default class CloudController {
    async handlePost(req: ExpressRequest, context: ControllerContext) {
        await this._createJobs();

        // await this._listJobs();
    }

    private async _createJobs() {
        let promises: any = [];
        for (const params of JobsParams) {
            promises.push(JobsManager.createJob({...params, env: "production"}));
            promises.push(JobsManager.createJob({...params, jobName: `${params.jobName}${DevNameSuffix}`, env: "development"}));
        }
        await Promise.all(promises);

    }
    private async _listJobs() {
        const schedulerClient = new CloudSchedulerClient();
        const parent = schedulerClient.locationPath(GcpConfig.projectId, GcpConfig.locationLower);
        const [jobs] = await schedulerClient.listJobs({ parent: parent });
        logger.info(`*** jobs: ${JSON.stringify(jobs)}`);
    }
}