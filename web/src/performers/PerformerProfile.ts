import BaseComponent from "../pepits/components/BaseComponent";
import { html, render as renderLit } from "lit-html";
import { msg } from '@lit/localize';
import * as _ from "lodash-es";
import "./PerformerProfile.css";
import '@web.awesome.me/webawesome-pro/dist/components/icon/icon.js';
import '@web.awesome.me/webawesome-pro/dist/components/file-input/file-input.js';
import '@web.awesome.me/webawesome-pro/dist/components/tooltip/tooltip.js';
import QueryCommand, { QueryCommandProps } from "../pepits/entities/QueryCommand";
import { Entity, QueryType } from "shared/pepits/entities/QueryDefs";
import "../pepits/components/HtmlEditor";
import ObjectUtil from "shared/pepits/util/ObjectUtil";
import RenderingUtil from "../pepits/renderers/RenderingUtil";

const PerformerEntityType = "touring.performer";
const ImageFiles = "image/png, image/webp, image/gif, image/jpeg";

export interface PerformerProfileProps {
    performerId
}

export default class PerformerProfile extends BaseComponent<PerformerProfileProps> { 
    private _performer: Entity;
    private _bioChanged = false;

    async loadData() {
        let command = new QueryCommand({
            querySpec: {
                entityTypeId: PerformerEntityType,
                entityId: this.props.performerId,
                fields: ["$image_url", "bio"],
            }
        });
        this._performer = (await command.execute()).data;
    }

    render() {  
        const imageUrl = this._performer["$image_url"]
        renderLit(html`
            <section class="pepits-section">
                <div class="section-header">
                    <h2 class="section-title">${msg("Profile")}</h2>
                    <div class="section-subtitle">${msg("The image and bio are shown on your public sign-up page.")}</div>
                </div>
                <div class="profile-content">
                    <div class="image-container">
                        ${imageUrl 
                            ? html`
                                <img @click=${this._handleEditImageCommand}/>
                                <div class="profile-image-actions">
                                    <wa-button variant="neutral" appearance="plain" @click=${this._handleEditImageCommand} class="btn-xs-plain">
                                        <wa-icon name="pen" variant="light" label="Edit"></wa-icon>
                                    </wa-button>
                                    <wa-button variant="neutral" appearance="plain" @click=${this._handleRemoveImage} class="btn-xs-plain">
                                        <wa-icon name="trash-can" variant="light" label="Delete"></wa-icon>
                                    </wa-button>
                                </div>
                            `
                            : html`
                                <wa-button class="add-image-btn" appearance="plain" variant="brand" @click=${this._handleEditImageCommand}>
                                    <wa-icon name="plus" variant="light"></wa-icon> ${msg("Add Image")}
                                </wa-button>
                            `}
                        <input type="file" accept="${ImageFiles}" hidden style="display: none"/>
                    </div>
                    <div class="bio-text-container">
                        <html-editor id="bio-editor" .props=${{value: this._performer.bio}}></html-editor>
                        <wa-tooltip for="bio-editor" trigger="manual">${msg("Saved")}</wa-tooltip>
                    </div>
                </div>
            </section>
        `, this);
        if (imageUrl) {
            this.querySelector<any>(".image-container img").src = imageUrl;
        }
        this.querySelector("input[type=file]").addEventListener("change", this._onProfileImageChange);
        const bioElem = this.querySelector<any>("html-editor");
        bioElem.addEventListener("focusout", this._onBioFocusOut);
        bioElem.addEventListener("change", this._onBioChanged);
    }
    
    private _handleEditImageCommand = (e) => {
        this.querySelector<any>("input[type=file]").click();
    }
    private _onProfileImageChange = async (e) => {
        const fileInput = e.target;
        const file = fileInput.files?.[0];
        if (!file) {
            return
        }
        // console.log(`image size: ${file.size}`);
        const formData = new FormData();
        formData.append("profileImage", file); // name doesn't matter
        await this._updatePerformer({}, {
            formData,
            monitorElem: this.querySelector(".image-container"),
        });
    }
    private _handleRemoveImage = async () => {
        await this._updatePerformer({image_bucket_file_name: null}, {
            monitorElem: this.querySelector(".image-container"),
            confirmationMessage: msg("Are you sure you want to remove the profile image?")
        });
    }
    private _onBioFocusOut = async(e) => {
        if (!this._bioChanged) {
            return;
        }
        const bioElem = this.querySelector<any>("html-editor");
        if (e.relatedTarget && bioElem.contains(e.relatedTarget)) {
            return;
        }
        await this._updatePerformer({bio: bioElem.value}, {});
        this._bioChanged = false;
        RenderingUtil.showNotificationTooltip(this.querySelector(".bio-text-container wa-tooltip"));
    }
    private _onBioChanged = () => {
        this._bioChanged = true;
    }
    private async _updatePerformer(entity: Entity, commandProps: Partial<QueryCommandProps<QueryType.Update>>, options?: {refresh: boolean}) {
        let command = new QueryCommand<QueryType.Update>(ObjectUtil.extendDeep({}, commandProps, {
            queryType: QueryType.Update,
            querySpec: {
                entityTypeId: PerformerEntityType,
                entityId: this.props.performerId,
                entity: entity
            },
            successMessage: null
        }));
        await command.execute();
        if (options?.refresh !== false) {
            this.refresh();
        }
    }
}
customElements.define("performer-profile", PerformerProfile);