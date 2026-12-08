import AppUtil from "../pepits/app/AppUtil";
import Router from "../pepits/app/Router";
import SessionsManager from "../pepits/app/SessionsManager";
import { CommandSpec } from "../pepits/commands/CommandDefs";
import { msg } from '@lit/localize';

export default class WebsiteHeaderProvider {
    getCommands(): CommandSpec[] {
        const commands: CommandSpec[] = [
            {
                label: msg("Log in"),
                buttonAttrs: {
                    appearance: "plain",
                    variant: "neutral"
                },
                handler: this._handleLoginCommand
            },
            {
                label: msg("Sign up"),
                buttonAttrs: {
                    appearance: "accent",
                    variant: "brand"
                },
                handler: this._handleNewPerformerCommand
            }
        ];
        /*
        if (SessionsManager.isDev()) {
            commands.push(AppUtil.getLangCommand());
        }
        */
        return commands;
    }
    private _handleLoginCommand = () => {
        AppUtil.navigateToApp();
    }
    private _handleNewPerformerCommand = () => {
        Router.navigate({
            pageId: "touring.website.new_performer_page"
        });
    }
}