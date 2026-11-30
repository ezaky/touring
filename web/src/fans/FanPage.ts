import BaseComponent from "../whiz/components/BaseComponent";
import { html, render as renderLit } from "lit-html";
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { msg, str } from '@lit/localize';
import { Entity } from "shared/whiz/entities/QueryDefs";
import "./FanPage.css";
import HttpCommand from "../whiz/commands/HttpCommand";
import "../whiz/components/Dialog";
import { EntityField } from "shared/whiz/entities/EntityField";
import { DialogButtonCancel, DialogButtonOk, DialogProps, DialogSubmitSpec } from "../whiz/components/DialogDefs";
import '@web.awesome.me/webawesome-pro/dist/components/divider/divider.js';
import QueryCommand from "../whiz/entities/QueryCommand";
import AppUtil from "../whiz/app/AppUtil";
import GeoUtil from "../whiz/util/GeoUtil";
import AppStateManager from "../whiz/app/AppStateManager";

const GeoPlaceEntityType = "touring.geoPlace";
const SubscriptionEntityType = "touring.fanSubscription";
const FanEmailKey = "touring.fan_email";

export default class FanPage extends BaseComponent {
    private _performer: Entity;
    private _subscription: Entity;

    async loadData() {
        const slug = (window.location.pathname || "").substring(1);
        if (!slug) {
            return;
        }
        const command = new HttpCommand({
            url: "touring/performer-public",
            params: {slug},
        });
        this._performer = await command.execute();

        const fanEmail = AppStateManager.getValue(FanEmailKey);
        if (fanEmail) {
            this._subscription = (await new QueryCommand({
                querySpec: {
                    entityTypeId: SubscriptionEntityType,
                    criteria: {
                        fan_email: fanEmail,
                        performer_id: this._performer.id
                    },
                    fields: ["fan_email", "place.name"]
                }
            }).execute()).data[0];
        }
    }
    render() {
        this.classList.add("gem-page");
        const performer = this._performer;
        if (!performer) {
            renderLit(html`<h3>${msg("There is nothing to see here.")}</h3>`, this);
            return;
        }
        renderLit(html`
            <div class="gem-section">
                <div class="fan-card">
                    ${this._renderHeader()}
                    ${this._renderForm()}
                    ${this._renderBio()}
                </div>
            </div>
        `, this);
    }
    private _renderHeader() {
        const performer = this._performer;
        const imageUrl = performer["$image_url"];
        return html`
            <header class="performer-header">
                ${imageUrl ? html`
                    <div class="performer-avatar">
                        <img src="${imageUrl}" />
                    </div>
                ` : ""}
                <h1 class="performer-name">${performer.name}</h1>
                <p class="performer-subtitle">
                    ${msg("Get an email when a tour is announced near you.")}
                </p>
            </header>
        `;
    }
    private _renderForm() {
        if (this._subscription) {
            return html`
                <div class="already-subscribed">
                    ${msg(str`You're on the list! We'll email you at ${this._subscription.fan_email} as soon as 
                        ${this._performer.name} is near ${this._subscription.place.name}.`)}
                </div>
            `
        }
        const fields: EntityField[] = [
            {
                name: "placeId",
                label: msg("Your city or town"),
                formField: {
                    moduleKey: "performers/GeoPlaceFormField",
                    attributes: {
                        placeholder: msg("e.g. Paris, New York...")
                    }
                },
                isRequired: true
            },
            {
                name: "email",
                label: msg("Email address"),
                formField: {
                    attributes: {
                        type: "email",
                        autocomplete: "email"
                    }
                },
                isRequired: true
            }
        ];
        let dialogProps: DialogProps = {
            formProps: {fields},
            buttons: [
                {id: DialogButtonOk, label: msg("Notify Me")},
                {id: DialogButtonCancel, label: null} // no cancel
            ],
            dialogHandler: {
                onSubmit: this._handleFanSubmit
            }
        }
        return html`
            <whiz-dialog .props=${dialogProps}></whiz-dialog>
            <p class="form-footnote">
                ${msg("Emails are sent for tour dates within 30 km. Unsubscribe anytime.")}
            </p>
        `
    }
    private _renderBio() {
        if (!this._performer.bio) {
            return;
        }
        return html`
            <div class="performer-bio-container">
                <wa-divider></wa-divider>
                <h2 id="bio-heading" class="bio-heading">About</h2>
                <div class="performer-bio">${unsafeHTML(this._performer.bio)}</div>
            </div>
        `;
    }
    private _handleFanSubmit = async (spec: DialogSubmitSpec) => {
       const formValues = spec.values;
        const command = new HttpCommand({
            url: "/touring/fans/add-subscription",
            method: "Post",
            params: {
                performerId: this._performer.id,
                email: formValues.email,
                placeId: formValues.placeId,
                lang: GeoUtil.getBrowserLangCode()
            },
            monitorElem: spec.monitorElem
        });
        await command.execute();
        AppStateManager.setValue(FanEmailKey, formValues.email);
        const placeCommand = new QueryCommand({
            querySpec: {
                entityTypeId: GeoPlaceEntityType,
                criteria: {id: formValues.placeId},
                fields: ["name"]
            },
            monitorElem: spec.monitorElem
        });
        let place = (await placeCommand.execute()).data;
        AppUtil.showSuccesss(msg(str`You're on the list! We'll email you as soon as ${this._performer.name} is near ${place.name}.`));

        // to render the already-subscribed state
        this.refresh();
    }
}
customElements.define("fan-page", FanPage);