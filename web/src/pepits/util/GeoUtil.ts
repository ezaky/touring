export default class GeoUtil {
    private static _langCode;
    private static _countryCode;
    
    static getBrowserLangCode(): string {
        if (this._langCode === undefined) {
            const lang = navigator.languages?.[0] || navigator.language || "en";
            this._langCode = lang.split("-")[0]?.toLowerCase() || null;
        }
        return this._langCode;
    }
    static getBrowserCountryCode(): string {
        if (this._countryCode === undefined) {
            this._countryCode = navigator.language.split("-")[1]?.toLowerCase() || null;
        }
        return this._countryCode;
    }
}