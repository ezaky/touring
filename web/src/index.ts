import AppLauncher from "./pepits/app/AppLauncher";
import ModuleMap from "./ModuleMap";
import "./pepits/app/PepitsApp";
import '@web.awesome.me/webawesome-pro/dist/styles/themes/default.css';
import '@web.awesome.me/webawesome-pro/dist/styles/utilities.css';
import '@web.awesome.me/webawesome-pro/dist/styles/native.css';
import './pepits/app/Pepits.css';
import BaseComponent from "./pepits/components/BaseComponent";

function launchApp() {
    // give pepits-app a chance to render before calling querySelector
    setTimeout(() => {
        let app = <BaseComponent>document.querySelector("pepits-app");
        new AppLauncher().launch({
            app,
            elem: app.querySelector(".app-content"),
            webModulesMap: ModuleMap
        });
    }, 1)
}

launchApp();