import { html } from "lit-html";
import AppUtil from "../pepits/app/AppUtil";
import SessionsManager from "../pepits/app/SessionsManager";
import { CommandAppearance, CommandSpec } from "../pepits/commands/CommandDefs";
import { DialogSubmitSpec } from "../pepits/components/DialogDefs";
import Dialog from "../pepits/components/Dialog";
import HttpCommand from "../pepits/commands/HttpCommand";
import Router from "../pepits/app/Router";
import CustomerMessageReason from "shared/tenants/CustomerMessageReason";
import { msg } from '@lit/localize';

const FeedbackSuccess = msg("Your feedback has been sent. We appreciate your time!");
const SupportSuccess = msg("Your message has been sent. We will get back to you as soon as possible!");

export default class AppHeaderProvider {
    getCommands(): CommandSpec[] {
        const userCommands: CommandSpec[] = [
            {
                label: msg("Contact Support"),
                icon: "message-question",
                handler: this._handleContactSupport
            },
            {
                label: msg("Send Feedback"),
                icon: "megaphone",
                handler: this._handleSendFeedback
            },
            {appearance: CommandAppearance.Divider},
            {
                label: msg("Log out"),
                icon: "arrow-right-from-bracket",
                handler: this._handleLogout
            }
        ];
        const commandSpecs: CommandSpec[] = [];
        if (SessionsManager.isDev()) {
            commandSpecs.push(
                {
                    label: "Test",
                    buttonAttrs: {
                        appearance: "outlined",
                        variant: "neutral"
                    },
                    handler: this._handleTestCommand
                },
                AppUtil.getLangCommand()
            );
        }
        commandSpecs.push({
            icon: "circle-user",
            cssClass: "header-icon-btn",
            commandSpecs: userCommands
        });

        return commandSpecs;
    }
    private _handleLogout = () => {
        AppUtil.logout(false);
    }
    private _handleContactSupport = (commandSpec: CommandSpec) => {
        this._handleUserMessage({
            reason: CustomerMessageReason.Support,
            introText: msg("Please leave your message below."),
            successMessage: SupportSuccess
        }, commandSpec);
    }
    private _handleSendFeedback = (commandSpec: CommandSpec) => {
        this._handleUserMessage({
            reason: CustomerMessageReason.Feedback,
            introText: msg("Please leave your feedback below."),
            successMessage: FeedbackSuccess
        }, commandSpec);
    }
    private _handleUserMessage(params, commandSpec: CommandSpec) {
        const onSubmit = async (spec: DialogSubmitSpec) => {
            return new HttpCommand({
                url: "/pepits/tenants/send-customer-message",
                method: HttpCommand.Post,
                params: {
                    message: spec.values.message,
                    reason: params.reason
                },
                monitorElem: spec.monitorElem,
                successMessage: params.successMessage
            }).execute();
        }
        Dialog.showDialog({
            title: commandSpec.label,
            formProps: {
                fields: [
                    {
                        name: "",
                        formField: {
                            render: () => html`
                                <div class="pepits-secondary-text" style="margin-bottom: var(--wa-space-xs)">${params.introText}</div>`
                        }
                    },
                    {
                        name: "message",
                        label: "",
                        isRequired: true,
                        formField: {
                            props: {useTextarea: true}
                        }
                    }
                ]
            },
            dialogHandler: {onSubmit}
        }); 
    }
    private _handleTestCommand() {
        Router.navigate({
            pageId: "touring.rootPages.test_page"
        });
    }
}