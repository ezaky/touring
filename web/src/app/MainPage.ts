import BaseComponent from '../pepits/components/BaseComponent';
import { AppExtension, AppsPointId, PluginConst } from 'shared/pepits/plugins/PluginDefs';
import { html, render as renderLit } from 'lit-html';  
import ExtensionHostRenderer from "../pepits/plugins/ExtensionHostRenderer";
import { PageExtension, PageNavSpec } from '../pepits/plugins/WebPluginDefs';
import WebModuleLoader from '../pepits/app/WebModuleLoader';
import '@web.awesome.me/webawesome-pro/dist/components/icon/icon.js';
import '@web.awesome.me/webawesome-pro/dist/components/page/page.js';
import '../pepits/commands/CommandsViewer';
import './MainPage.css';
import * as _ from "lodash-es";
import PluginsManager from 'shared/pepits/plugins/PluginsManager';
import { msg } from '@lit/localize';
import LocalizationManager from '../pepits/app/LocalizationManager';
import { CommandSpec } from '../pepits/commands/CommandDefs';
import AppUtil from '../pepits/app/AppUtil';
import AppStateManager from '../pepits/app/AppStateManager';
import WebsiteHeaderProvider from '../website/WebsiteHeaderProvider';
import AppHeaderProvider from './AppHeaderProvider';

const AppName = "Pepits Touring";
const WebsiteHomePageId = "touring.website.home_page";
const FanPageId = "touring.rootPages.fan_page";
const UnsubscribePageId = "touring.website.unsubscribe_page";
const CreationMessageKey = "touring.initial_message";
const UnsubscribeUrlPath = "/unsubscribe";

export default class MainPage extends BaseComponent {
    private _hostRenderer: ExtensionHostRenderer;
    private _urlPath: string;
    private _isApp: boolean;
    private _isFan: boolean;

    initProps(props: any): void {
        super.initProps(props);

        this._urlPath = window.location.pathname;

        this._isApp = this._urlPath === PluginsManager.getSingleExtension<AppExtension>(AppsPointId)?.appUrlPath;
        if (!this._isApp) {
            this._isFan = this._urlPath !== "/";
        }
    }

    async loadData() {
        await LocalizationManager.initializeLang();
    }
    render() {
        const message = AppStateManager.getValue(CreationMessageKey);
        if (message) {
            AppStateManager.removeValue(CreationMessageKey);
            AppUtil.showSuccesss(message);
        }
        let template = html`<wa-page class="main-page">
            <header slot="header"></header>
            <main class="page-content"></main>
        </wa-page>`;

        renderLit(template, this);
        this._hostRenderer = new ExtensionHostRenderer({
            pointId: PluginConst.rootPagesPointId,
            renderSelectors: this._renderPageSelectors,
            setPageNavSpec: this._setPageNavSpec,
            firstPageId: this._getFirstPageId()
        });
        this._renderHeader();
        this._hostRenderer.render();
    }
    disconnectedCallback() {
        super.disconnectedCallback();
        this._hostRenderer.hostDisconnected();
    }
    private _renderHeader = () => {
        let commands: CommandSpec[];
        if (!this._isFan) {
            const provider: any = this._isApp ? new AppHeaderProvider() : new WebsiteHeaderProvider();
            commands = provider.getCommands();
        }
        let template = html`
            <div class="main-header">
                <div class="header-title">
                    <div class="logo-container" @click=${this._onLogoClick}>
                        <wa-icon name="gem" variant="light" class="logo-icon"></wa-icon><div class="app-name">${AppName}</div>
                    </div>
                </div>
                ${commands ? html`
                    <div class="header-right">
                        <pepits-commands .props=${{commands: commands}}></pepits-commands>
                    </div>
                ` : ""}
            </div>
        `;
        renderLit(template, <any>this.querySelector(`.main-page [slot="header"]`));

    }
    private _renderPageSelectors = (extensions: PageExtension[]) => {
    }
    private _setPageNavSpec = async (spec:PageNavSpec) => {
        const extension = PluginsManager.getExtension<PageExtension>(spec.pageId);
        let containerElem = this.querySelector<HTMLElement>(".page-content");
        let props = spec.props;
        if (extension) {
            props = _.extend(props || {}, {extension: extension});
        }
        await WebModuleLoader.loadPage(spec.pageId, props, containerElem);
    }
    private _getFirstPageId() {
        if (this._isApp) {
            return null;
        }
        if (this._urlPath === UnsubscribeUrlPath) {
            return UnsubscribePageId;
        }
        if (this._isFan) {
            return FanPageId;
        }
        return WebsiteHomePageId;
    }
    private _onLogoClick() {
        window.location.href = "/";
    }
}

customElements.define("main-page", MainPage);