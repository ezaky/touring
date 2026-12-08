import { configureLocalization } from '@lit/localize';
import { sourceLocale, targetLocales, allLocales } from "../../generated/locale-codes";
import AppStateManager from './AppStateManager';
import { EnumItem } from 'shared/pepits/entities/EntityField';
import GeoUtil from '../util/GeoUtil';

const LangKey = "touring.lang";

class LocalizationManager {
    private _getLocaleFn;
    private _setLocaleFn;
    
    constructor() {
        const config = configureLocalization({
            sourceLocale,
            targetLocales,
            loadLocale: (locale: string) => import(`../../generated/locales/${locale}`),
        });
        this._getLocaleFn = config.getLocale;
        this._setLocaleFn = config.setLocale;
    }
    async initializeLang() {
        let lang = AppStateManager.getValue(LangKey);
        if (!lang) {
            lang = GeoUtil.getBrowserLangCode();
        }
        if (!allLocales.includes(<any>lang)) {
            return;
        }
        await this._setLocaleFn(lang);
    }
    getLang() {
        return this._getLocaleFn();
    }
    setLang(lang) {
        AppStateManager.setValue(LangKey, lang);
    }
    getLangEnumItems(): EnumItem[] {
        return [
            {value: "en", label: "English"},
            {value: "fr", label: "Français"}
        ];
    }
}
export default new LocalizationManager();