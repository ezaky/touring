import { PersistQuery } from "../pepits/entities/Query";
import * as _ from "lodash-es";
import EntitiesDataHandler from "../pepits/entities/EntitiesDataHandler";
import { ControllerContext } from "../pepits/controllers/ControllerDefs";
import FileUtil from "../pepits/util/FileUtil";
import CloudProviders from "../cloud/CloudProviders";
import { FindQuery } from "../pepits/entities/FindQuery";
import { CreateQueryResult, FindQueryResult, UpdateQueryResult } from "shared/pepits/entities/QueryDefs";
import StringUtil from "shared/pepits/util/StringUtil";
import { GcpConfig } from "../gcp/GcpDefs";
import { FileDescriptor } from "../cloud/CloudDefs";
import sanitizeHtml from 'sanitize-html';
import ServerPerformerUtil from "./ServerPerformerUtil";
import EnvUtil from "../pepits/util/EnvUtil";
import EmailSender, { EmailSenderType } from "../app/EmailSender";
import { ServerAppConst } from "../app/ServerAppDefs";

const PerformerEntityType = "touring.performer";
const GcpImageUrl = `https://storage.googleapis.com/${GcpConfig.bucketName}/{0}`;

export default class PerformersDataHandler extends EntitiesDataHandler {
    async preFind(query: FindQuery) {
        if (query.hasField("$image_url")) {
            query.addSelectField({field: "image_bucket_file_name"});
        }
    }
    async postFind(result: FindQueryResult, query: FindQuery) {
        if (!query.hasField("$image_url")) {
            return;
        }
        const performer = result.data[0];
        const fileName = performer.image_bucket_file_name;
        if (fileName) {
            performer["$image_url"] = StringUtil.substitute(GcpImageUrl, fileName);
        }
    }
    async preCreate(query: PersistQuery) {
        const entity = query.getEntity();
        entity["slug"] = await ServerPerformerUtil.getUniqueSlug(entity.name, query.getContext());
    }
    async postCreate(result: CreateQueryResult, query: PersistQuery) {
        if (EnvUtil.isProduction()) {
            new EmailSender().send({
                resendOptions: {
                    subject: "Performer Created",
                    to: [ServerAppConst.adminEmail]
                },
                text: `Performer created:\n\n${JSON.stringify(_.omit(query.getEntity(), "password"))}`,
                senderType: EmailSenderType.Admin,
                isPlainText: true
            });
        }
    }
    async preUpdate(query: PersistQuery) {
        const context: ControllerContext = query.getContext();
        let files = (<any>query.getContext().req).files;
        const entity = query.getEntity();
        if (!_.isEmpty(files)) {
            entity.image_bucket_file_name = await this._uploadImageFile(files, context);
            await this._deleteImageFile(query.getEntityId(), context);
            return;
        }
        if (entity.image_bucket_file_name === null) {
            await this._deleteImageFile(query.getEntityId(), context);
        }
        if (entity.bio) {
            entity.bio = this._sanitizeHtml(entity.bio);
        }
    }
    private async _uploadImageFile(files: FileDescriptor[], context: ControllerContext) {
        if (files.length > 1) {
            throw new Error("Expected only 1 file");
        }
        const {bucketFilename} = await CloudProviders.getStorageProvider().uploadFile(files[0], context);
        FileUtil.deleteUploadedFiles(files);
        return bucketFilename;
    }
    private async _deleteImageFile(entityId, context: ControllerContext) {
        const entity = (await context.db.findOne({
            entityTypeId: PerformerEntityType,
            fields: ["image_bucket_file_name"],
            criteria: {id: entityId}
         }, context)).data;
         if (entity?.image_bucket_file_name) {
            await CloudProviders.getStorageProvider().deleteFile(entity.image_bucket_file_name);
         }
    }
    private _sanitizeHtml(html: string): string {
        const sanitized = sanitizeHtml(html, {
            allowedTags: [ "p", "div", "ul", "ol", "li", "b", "i", "a", "br" ],
            allowedAttributes: {
                'a': [ 'href', 'target' ]
            }
        });
        return sanitized;
    }
}