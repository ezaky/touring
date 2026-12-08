import pLimit from "p-limit";
import * as _ from "lodash-es";

const DefaultConcurrencyLimit = 50;

export default class ServerAsyncUtil {
     static async batchAsync(items: unknown[], taskFn: (item) => Promise<any>, 
            options?: {concurrencyLimit?: number, allSettled?: boolean}) {
        options = _.defaults({...(options || {})}, {
            concurrencyLimit: DefaultConcurrencyLimit,
            allSettled: false
        });

        const limit = pLimit(options.concurrencyLimit);
        const promises = items.map((item) => limit(() => taskFn(item)));
        if (options.allSettled) {
            return Promise.allSettled(promises);
        }
        return Promise.all(promises);
     }
}