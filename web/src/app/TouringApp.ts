import BaseComponent from "../pepits/components/BaseComponent";
import { html, render as renderLit } from 'lit-html';  
import '@web.awesome.me/webawesome-pro/dist/components/toast/toast.js';
import '../pepits/components/ConfirmationDialog';

import AppUtil from '../pepits/app/AppUtil';

export default class TouringApp extends BaseComponent {
    render() {
        renderLit(html`
            <div class="app-content"></div>
            <wa-toast placement="top-center"></wa-toast>
            <confirmation-dialog></confirmation-dialog>
            `, this);

        AppUtil.appToast = this.querySelector("wa-toast"); 
    }
}
customElements.define("touring-app", TouringApp);