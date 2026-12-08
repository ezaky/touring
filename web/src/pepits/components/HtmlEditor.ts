import BaseComponent from "./BaseComponent";

import { init as PellInit } from 'pell';
import * as _ from "lodash-es";
import '@web.awesome.me/webawesome-pro/dist/components/icon/icon.js';
import 'pell/dist/pell.min.css';
import "./HtmlEditor.css";
import Dialog from "./Dialog";
import { msg } from '@lit/localize';

export interface HtmlEditorProps {
    value: string
}
export default class HtmlEditor extends BaseComponent<HtmlEditorProps> {
    private _editor;
    private _savedRange: Range;

    render() {
        if (this._editor) {
            return;
        }
        this._editor = PellInit({
            element: this,
            actions: this._getActions(),
            onChange: this._onHtmlChanged
        });
        this.setAttribute("tabindex", "-1");
        this.addEventListener("focusin", this._onFocusIn);
        this.addEventListener("focusout", this._onFocusOut);
        this._editor.content.addEventListener("paste", this._onPaste);

        const html = this.props.value;
        if (html) {
            this.querySelector(".pell-content").innerHTML = html;
        }
    }
    get value(): string {
        let html = this.querySelector(".pell-content").innerHTML; 
         if (!html || html === "<p><br></p>" || html === "<p></p>" || html === "<br>") {
            return null;
         }
         // they put &nbsp; in unexpected and problematic places
         html = html.replace(/&nbsp;/g, " ");
         return html;
    }
    private _getActions() {
         let actions: any[] = [
            {
               id: "bold",
               title: "Bold",
               icon: "bold"
            },
            {
               id: "italic",
               title: "Italic",
               icon: "italic"
            },
            {
                id: "ulist",
                title: "Unordered List",
                icon: "list-ul"
            },
            {
                id: "olist",
                title: "Ordered List",
                icon: "list-ol"
            },
            {
               title: "Link",
               icon: "link",
               handler: this._insertLink
            }
         ];
         for (let action of actions) {
            action.name = action.id; // pell.js expects it in name
            !action.name && (action.name = _.uniqueId());
            action.icon = `<wa-icon name="${action.icon}" label="Edit"></wa-icon>`;
            if (action.handler) {
               action.result = action.handler;
            }
         }
         return actions;
    }
    private _onHtmlChanged = () => {
        this.dispatchEvent(new CustomEvent("change", {
            bubbles: true, 
            composed: true 
        }));
    }
    private _onFocusIn = () => {
        document.addEventListener("selectionchange", this._onSelectionChanged, false);
    }
    private _onFocusOut = () => {
        document.removeEventListener("selectionchange", this._onSelectionChanged, false);
    }
    private _onPaste = (e) => {
        // paste plain text because most probably the pasted html has tags that we don't support
        e.preventDefault();
        const clipboardData = e.clipboardData;
        const plainText = clipboardData ? clipboardData.getData('text/plain') : "";
        if (!plainText) {
            return;
        }
        // Preserve line breaks cleanly while avoiding raw HTML injection
        const lines = plainText.split(/\r?\n/);
        const fragment = document.createDocumentFragment();
        lines.forEach((line, index) => {
            fragment.appendChild(document.createTextNode(line));
            if (index < lines.length - 1) {
                fragment.appendChild(document.createElement('br'));
            }
        });
        this._savedRange.deleteContents();
        this._insertNode(fragment);
        this._editor.content.dispatchEvent(new Event("input", { bubbles: true }));
    }
    private _onSelectionChanged = () => {
        // need to save the range, because calling window.getSelection()?.getRangeAt(0) after focus changes, we might get a range 
        // // outside the editor or lose the exact position where the user was typing
        const selection = window.getSelection();
        // selection.rangeCount === 0 means the browser's Selection currently holds no Range at all. 
        // // Empty selections have rangeCount 1
        if (!selection || !selection.rangeCount) {
            return;
        }
        this._savedRange = selection.getRangeAt(0).cloneRange();
    }
    private _insertLink = async () => {
        const selection = window.getSelection();
        if (!selection || !this._savedRange || !this.contains(this._savedRange.startContainer)) {
            return;
        }
        const url = await this._promptForUrl();
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.target = "_blank";
        anchor.textContent = url;
        this._insertNode(anchor);
    }
    private _insertNode(node) {
        const range = this._savedRange;
        if (!range) {
            return;
        }
        range.collapse(true);
        range.insertNode(node);
        // Move caret right after the inserted link
        range.collapse(false);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
    }
    private async _promptForUrl(): Promise<string> {
        const dialog = Dialog.showDialog({
            title: msg("Insert Link"),
            formProps: {
                fields: [{
                    name: "url",
                    label: "",
                    isRequired: true
                }]
            },
            dialogHandler: {onSubmit: () => {}}
        });
        const url = (await dialog.promise()).url;
        const normalizedUrl = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(url) ? url : `https://${url}`;
        return new URL(normalizedUrl).href;
       
    }
}
customElements.define("html-editor", HtmlEditor);