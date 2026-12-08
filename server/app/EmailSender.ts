import { CreateEmailOptions, Resend } from "resend";
import FileUtil from "../pepits/util/FileUtil";
import StringUtil from "shared/pepits/util/StringUtil";
import { ServerAppConst } from "./ServerAppDefs";
import logger from "../pepits/server/Logger";

export enum EmailSenderType {
    Admin = "Admin",
    Support = "Support",
    App = "App"
}
export interface EmailSenderParams {
    resendOptions: Partial<CreateEmailOptions>,
    text: string,
    senderType?: EmailSenderType,
    isPlainText?: true
}

const ResendAPIKey = process.env.RESEND_API_KEY;
const HtmlTemplateUri = "app/email_template.html";
const LogoUrl = "https://www.touring.pepits.app/pepits.png";

const SenderTypeInos = {
    [EmailSenderType.Admin]: {
        from: `Pepits Touring Admin <${ServerAppConst.supportEmail}>`
    },
    [EmailSenderType.Support]: {
        from: `Pepits Touring Support <${ServerAppConst.supportEmail}>`
    },
    [EmailSenderType.App]: {
        from: `Pepits Touring <${ServerAppConst.supportEmail}>`
    }
}

let htmlTemplate: string;
const Footer = "<p>Pepits Touring</p>";

export default class EmailSender {
    async send(params: EmailSenderParams) {
        if (!ResendAPIKey) {
            throw new Error(`RESEND_API_KEY is missing from .env file`);
        }
        if (!htmlTemplate) {
            htmlTemplate = await FileUtil.readFile(HtmlTemplateUri);
        }
        const info = SenderTypeInos[params.senderType];
        const resendOptions = <CreateEmailOptions> {
            ...params.resendOptions, 
            from: info.from
        }
        if (!params.isPlainText) {
            const customHead = params.text.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1] || "";
            let customContent = params.text.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] || params.text;
            customContent += Footer;
            const qualifier = params.senderType;
            resendOptions.html = StringUtil.substitute(htmlTemplate, customHead, LogoUrl, customContent, qualifier);
            // console.log(`email html: ${resendOptions.html}`);
        } else {
            resendOptions.text = params.text
        }
        try {
            await new Resend(ResendAPIKey).emails.send(resendOptions);
            logger.info(`Sent email to ${resendOptions.to}`);
        } catch (error) {
            logger.error({err: error}, `Error while sending an email: ${JSON.stringify(resendOptions)}`);
        }
    }
}