import BaseComponent from "../whiz/components/BaseComponent";
import { html, render as renderLit } from "lit-html";
import HttpCommand from "../whiz/commands/HttpCommand";
import * as _ from "lodash-es";
import UrlUtil from "../whiz/util/UrlUtil";
import { msg } from '@lit/localize';

const UrlParam = "p";

export default class UnsubscribePage extends BaseComponent {
    async loadData(): Promise<any> {
        const param = UrlUtil.getBrowserUrlParam(UrlParam);
        if (!param) {
            return;
        }
        const {email, performer} = JSON.parse(atob(param));
        if (!email || !performer) {
            return;
        }
        return (new HttpCommand({
            url: "/touring/fans/unsubscribe",
            method: HttpCommand.Post,
            params: {email, performerId: performer}
        })).execute(); 
    }
    render(data) {
        // ezez
        renderLit(html`
            <h3>${msg("You have been unsubscribed successfully.")}</h3>
        `, this);
    }
}
customElements.define("unsubscribe-page", UnsubscribePage);