import BaseComponent from "../pepits/components/BaseComponent";
import { html, render as renderLit } from "lit-html";
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { repeat } from 'lit/directives/repeat.js';
import { msg, str } from '@lit/localize';
import { Entity } from "shared/pepits/entities/QueryDefs";
import "./FanPage.css";
import HttpCommand from "../pepits/commands/HttpCommand";
import "../pepits/components/Dialog";
import { EntityField } from "shared/pepits/entities/EntityField";
import { DialogButtonCancel, DialogButtonOk, DialogProps, DialogSubmitSpec } from "../pepits/components/DialogDefs";
import '@web.awesome.me/webawesome-pro/dist/components/divider/divider.js';
import QueryCommand from "../pepits/entities/QueryCommand";
import AppUtil from "../pepits/app/AppUtil";
import GeoUtil from "../pepits/util/GeoUtil";
import AppStateManager from "../pepits/app/AppStateManager";
import AsyncUtil from "shared/pepits/util/AsyncUtil";
import PerformerUtil from "../performers/PerformerUtil";
import * as _ from "lodash-es";
import DateUtil from "../pepits/util/DateUtil";

const GeoPlaceEntityType = "touring.geoPlace";
const SubscriptionEntityType = "touring.fanSubscription";
const FanEmailKey = "touring.fan_email";

export default class FanPage extends BaseComponent {
    private _performer: Entity;
    private _tourStops: Entity[];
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
        const promises: any = {};
        promises.tourStops = PerformerUtil.queryTourStops(this._performer.id);
        const fanEmail = AppStateManager.getValue(FanEmailKey);
        if (fanEmail) {
            promises.subscription = new QueryCommand({
                querySpec: {
                    entityTypeId: SubscriptionEntityType,
                    criteria: {
                        fan_email: fanEmail,
                        performer_id: this._performer.id
                    },
                    fields: ["fan_email", "place.name"]
                }
            }).execute();
        }
        const data = await AsyncUtil.all(promises);
        this._tourStops = data.tourStops;
        if (data.subscription) {
            this._subscription = data.subscription.data[0]
        }
    }
    render() {
        this.classList.add("pepits-page");
        const performer = this._performer;
        if (!performer) {
            renderLit(html`<h3>${msg("There is nothing to see here.")}</h3>`, this);
            return;
        }
        renderLit(html`
            <div class="fan-card">
                ${this._renderHeader()}
                ${this._renderTourStops()}
                ${this._renderForm()}
                ${this._renderBio()}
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
    private _renderTourStops() {
        if (_.isEmpty(this._tourStops)) {
            return;
        }
        return html`
            <h2 class="fan-section-heading">${msg("Upcoming Dates")}</h2>
            <div class="tour-stops-list wa-stack wa-gap-xs">
                ${repeat(
                    this._tourStops,
                    (entity: Entity) => entity.id,
                    (entity, index) => this._renderTourStop(entity)
                )}
            </div>
            <wa-divider></wa-divider>
        `;
    }
    private _renderTourStop(tourStop: Entity) {
        return html`
            <div class="tour-stop">
                <div class="tour-place">${tourStop.place.name}</div>
                <div class="tour-dates">${DateUtil.formatDateRange(tourStop.start_date, tourStop.end_date)}</div>
            </div>
        `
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
                label: "",
                formField: {
                    moduleKey: "performers/GeoPlaceFormField",
                    attributes: {
                        placeholder: msg("e.g. Paris, London...")
                    }
                },
                isRequired: true
            },
            {
                name: "email",
                label: "",
                formField: {
                    attributes: {
                        type: "email",
                        autocomplete: "email",
                        placeholder: msg("Your email")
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
            <h2 class="fan-section-heading">${msg("Subscribe")}</h2>
            <pepits-dialog .props=${dialogProps}></pepits-dialog>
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
                <h2 class="fan-section-heading">${msg("About")}</h2>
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