import BaseComponent from "../pepits/components/BaseComponent";
import { html, render as renderLit } from "lit-html";
import "../pepits/components/Dialog";
import '@web.awesome.me/webawesome-pro/dist/components/divider/divider.js';
import '@web.awesome.me/webawesome-pro/dist/components/icon/icon.js';
import { DialogButtonCancel, DialogButtonOk, DialogProps, DialogSubmitSpec } from "../pepits/components/DialogDefs";
import HttpCommand from "../pepits/commands/HttpCommand";
import * as _ from "lodash-es";
import { EntityField, SemanticType } from "shared/pepits/entities/EntityField";
import AppUtil from "../pepits/app/AppUtil";
import { msg, str } from '@lit/localize';
import AppStateManager from "../pepits/app/AppStateManager";

const UserExistsError = msg("There is already a performer with this email. Use the login link if you already have an account.");
const NewAccountSuccess = msg("Your account has been created successfully. Welcome to Pepits Touring!");

const MinPasswordLength = 8;
const PasswordLengthError = msg(str`Must be at least ${MinPasswordLength} characters`);
const PasswordRepeatError = msg("Password and Confirm Password should be the same");
const CreationMessageKey = "touring.initial_message";
const NameDebounceTime = 300;
const PublicUrlLabel = msg("Public Link: ");
const EmptyPublicUrl = "-";

export default class NewPerformerPage extends BaseComponent {
    render() {
        this.classList.add("pepits-page");
        let fields: EntityField[] = [
            {
                name: "name",
                label: msg("Name"),
                isRequired: true,
                formField: {
                    props: {
                        hintHtml: `${PublicUrlLabel}<span class="hint-url">${EmptyPublicUrl}</span>`
                    }
                }
            },
            {
                name: "email",
                label: msg("Email"),
                isRequired: true
            },
            {
                name: "password",
                label: msg("Password"),
                semanticType: SemanticType.Password,
                formField: {
                    attributes: {
                        hint: msg(str`At least ${MinPasswordLength} charactrers`),
                        autocomplete: "new-password"
                    }
                },
                isRequired: true
            },
            {
                name: "confirm-password",
                label: msg("Confirm Password"),
                semanticType: SemanticType.Password,
                formField: {
                    attributes: {
                        autocomplete: "new-password"
                    }
                },
                isRequired: true
            }
        ];
        const title = msg("Performer Sign Up");
        const subTitle = msg("Free during launch. No credit card required.");
        const submitLabel = msg("Create Account");
        let dialogProps:DialogProps = {
            formProps: {fields},
            buttons: [
                {id: DialogButtonOk, label: submitLabel},
                {id: DialogButtonCancel, label: null} // no cancel
            ],
            dialogHandler: {
                onSubmit: this._handleSubmit
            }
        }
        renderLit(html`
            <main class="pepits-section">
                <header class="page-header">
                    <h1 class="page-title">${title}</h1>
                    <p class="page-subtitle">${subTitle}</p>
                </header>
                <pepits-dialog .props=${dialogProps}></pepits-dialog>
                <p class="pepits-muted-text" style="text-align: center; padding-top: var(--wa-space-l)">
                    ${msg("Already have an account?")} <a href="#" @click=${this._onLoginClick}>${msg("Log in")}</a>
                </p>
            </main>
        `, this);
        this.querySelector("pepits-dialog").addEventListener("pepits-rendered", this._onDialogRendered);
    }
    private _onDialogRendered = (e) => {
        const element = e.srcElement;
        if (element.getAttribute("name") !== "name") {
            return;
        }
        element.addEventListener("input", _.debounce(this._onNameInput, NameDebounceTime));
    }
    private _handleSubmit = async (spec: DialogSubmitSpec) => {   
        if (!this._validateCreationFields(spec)) {
            return;
        }
        const formValues = spec.values;
        let command = new HttpCommand({
            url: "/touring/performers/new",
            method: HttpCommand.Post,
            params: {
                name: formValues.name,
                email: formValues.email,
                password: formValues.password
            },
            monitorElem: spec.monitorElem
        });
        const response = await command.execute();
        const errors = response.errors;
        if (!_.isEmpty(errors)) {
            this._handleCreationErrors(errors, spec.form);
            return;
        }
        AppStateManager.setValue(CreationMessageKey, NewAccountSuccess);
        // NewPerformerController did a login
        AppUtil.navigateToApp();
    }
    private _handleCreationErrors(errors, form) {
        // populate the errors in reverse order because the last is reported first.
        if (errors.userExists) {
            form.setFieldError("email", UserExistsError);
        }
    }
    private _validateCreationFields(spec: DialogSubmitSpec) {   
        const formValues = spec.values;
        const password = formValues["password"];
        if (password.length < MinPasswordLength) {
           spec.form.setFieldError("password", PasswordLengthError);
           return false;
        }
        if (password !== formValues["confirm-password"]) {
            spec.form.setFieldError("confirm-password", PasswordRepeatError);
            return false;
        }
        return true;
    }
    private _onNameInput = async (e) => {
        const inputField = e.srcElement; // wa-input element
        const name = inputField.value;
        let hintUrl;
        if (name) {
            const reponse = await (new HttpCommand({
                url: "/touring/performers/preview-url",
                method: HttpCommand.Get,
                params: {name}
            })).execute();
            hintUrl = reponse.url;
            const parts = hintUrl.split("/");
            parts[parts.length-1] = `<b>${parts[parts.length-1]}</b>`;
            hintUrl = parts.join("/");
        } else {
            hintUrl = EmptyPublicUrl;
        }
        const urlElem = inputField.querySelector('.hint-url');
        urlElem.innerHTML = hintUrl;
    }
    private _onLoginClick = () => {
        AppUtil.navigateToApp();
    }
}
customElements.define("new-performer-page", NewPerformerPage);