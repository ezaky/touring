import BaseComponent from "../pepits/components/BaseComponent";
import { html, render as renderLit } from "lit-html";
import { msg } from '@lit/localize';
import "./HomePage.css";
import Router from "../pepits/app/Router";

export default class HomePage extends BaseComponent {
    render() {
        this.classList.add("pepits-page");
        renderLit(html`
            ${this._renderHero()}
            ${this._renderOverview()}
            ${this._renderFooter()}
        `, this);
    }
    private _renderHero() {
        return html`
            <section class="pepits-section hero-section">
                <span class="hero-badge">${msg("For touring performers")}</span>
                <h1 class="hero-headline">${msg("Tell fans when you’re coming to town.")}</h1>
                <p class="hero-subheadline">
                    ${msg("Set up a simple page with your photo, bio, and tour dates. Share your link anywhere and email your fans automatically when you’re nearby.")}
                </p>
                <div class="hero-cta-group">
                    <wa-button appearance="accent" variant="brand" @click=${this._onNewPerformer}>${msg("Performer Sign Up")}</wa-button>
                </div>
                <p class="hero-reassurance">
                    ${msg("Free during Launch • No social algorithm")}
                </p>
            </section>
        `;
    }
    private _renderOverview() {
        return html`
            <section class="pepits-section how-it-works-section">
                <div class="section-header">
                    <h2 class="section-title">${msg("How It Works")}</h2>
                </div>

                <div class="steps-grid">
                    <article class="step-card">
                        <div class="step-number">1</div>
                        <h3 class="step-title">${msg("Get your page link")}</h3>
                        <p class="step-description">${msg("Add a photo and short bio and get a shareable link like touring.pepits.app/yourname.")}</p>
                    </article>

                    <article class="step-card">
                        <div class="step-number">2</div>
                        <h3 class="step-title">${msg("Add your stops")}</h3>
                        <p class="step-description">${msg("Enter the cities and date ranges you’re performing.")}</p>
                    </article>

                    <article class="step-card">
                        <div class="step-number">3</div>
                        <h3 class="step-title">${msg("Fans get notified")}</h3>
                        <p class="step-description">${msg("Fans enter their town and email once, then get an automatic email when you add a stop nearby.")}</p>
                    </article>
                </div>
            </section>
        `;
    }
    private _renderFooter() {
        return html`
            <footer class="site-footer">
                <p class="footer-copyright">Pepits Touring &copy; ${new Date().getFullYear()}. ${msg("All rights reserved.")}</p>
            </footer>
        `;
    }
    private _onNewPerformer = () => {
        Router.navigate({
            pageId: "touring.website.new_performer_page"
        });
    }
}
customElements.define("home-page", HomePage);