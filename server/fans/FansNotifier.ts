import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import DbManager from "../pepits/entities/DbManager";
import * as _ from "lodash-es";
import JobHandler from "../jobs/JobHandler";
import logger from "../pepits/server/Logger";
import SqlDb from "../pepits/sql/SqlDb";
import EmailTemplates from "./EmailTemplates";
import StringUtil from "shared/pepits/util/StringUtil";
import EmailSender, { EmailSenderType } from "../app/EmailSender";
import ServerAsyncUtil from "../pepits/util/ServerAsyncUtil";
import ServerUtil from "../pepits/server/ServerUtil";

const Sql = `SELECT DISTINCT
  fs.id AS subscription_id,
  fs.fan_email,
  fs.performer_id AS performer_id,
  fs.fan_lang AS fan_lang,
  performers.name AS performer_name,
  performers.slug AS slug,
  sub_place.name AS fan_place,
  tour_place.name AS tour_place,
  ts.id AS tour_stop_id,
  ts.start_date AS start_date,
  ts.end_date AS end_date,
  ROUND((ST_Distance(sub_place.location, tour_place.location) / 1000.0)::NUMERIC, 1) AS distance_km
FROM fan_subscriptions fs
JOIN performers 
  ON fs.performer_id = performers.id
JOIN geo_places sub_place
  ON sub_place.id = fs.place_id
JOIN tour_stops ts
  ON ts.performer_id = fs.performer_id
JOIN geo_places tour_place
  ON tour_place.id = ts.place_id
WHERE NOT fs.notified AND fs.active_status='Active'
    AND ST_DWithin(sub_place.location, tour_place.location, 30000)
    AND CURRENT_DATE >= (ts.start_date - INTERVAL '3 days')
    AND CURRENT_DATE <= (ts.end_date)
`;
const SubscriptionEntityType = "touring.fanSubscription";
const DefaultLang = "en";
const UnsubscribeWebUri = "/unsubscribe";

export default class FansNotifier implements JobHandler {
    async run(params) {
        const subscriptionIds = [];
        const rows = await DbManager.getDb().invokeWithConnection({}, async (context: ControllerContext) => {
            return (<SqlDb>context.db).executeSql(Sql, context);
        });
        const results = await ServerAsyncUtil.batchAsync(rows, async row => {
            subscriptionIds.push(row.subscription_id);
            const lang = row.fan_lang || DefaultLang;
            const emailInfo = EmailTemplates[lang];
            const unsubscribeParam = btoa(JSON.stringify({
                email: row.fan_email,
                performer: row.performer_id
            }));
            const emailHtml = StringUtil.renderTemplate(emailInfo.content, {
                performerName: row.performer_name,
                fanPlace: row.fan_place,
                tourPlace: row.tour_place,
                dateRange: FansNotifier._formatDateRange(lang, row.start_date, row.end_date),
                performerPageUrl: `${ServerUtil.getWebBaseUrl()}/${row.slug}`,
                unsubscribeUrl: `${ServerUtil.getWebBaseUrl()}${UnsubscribeWebUri}?p=${encodeURIComponent(unsubscribeParam)}`
            });
            return new EmailSender().send({
                resendOptions: {
                    subject: emailInfo.subject,
                    to: [row.fan_email]
                },
                text: emailHtml,
                senderType: EmailSenderType.App
            })
        }, {allSettled: true});

        const notifiedSubscriptionIds = [];
        for (let i = 0; i < results.length; ++i) {
            (results[i].status === "fulfilled") && notifiedSubscriptionIds.push(subscriptionIds[i]);
        }
        if (notifiedSubscriptionIds.length) {
            await DbManager.getDb().invokeWithConnection({}, async (context: ControllerContext) => {
                context.db.update({
                    entityTypeId: SubscriptionEntityType,
                    entity: {notified: true},
                    criteria: {id: notifiedSubscriptionIds}
                }, context);
            })
        }
    }

    private static _formatDateRange(locale: string, startDate: string, endDate: string): string {
        const start = this._parseIsoDateToUtc(startDate);
        const end = this._parseIsoDateToUtc(endDate);
        const formatter = new Intl.DateTimeFormat(locale, {
            year: "numeric",
            month: "short",
            day: "numeric",            
            timeZone: "UTC"
        });
        return formatter.formatRange(start.date, end.date);
    }
    private static _parseIsoDateToUtc(dateStr: string): {date: Date, year: number; month: number; day: number} {
        const [year, month, day] = dateStr.split("-").map(Number);
        return {
            date: new Date(Date.UTC(year, month - 1, day)),
            year, month, day
        };
    }
}
