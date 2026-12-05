const UnsubscribeColor = "#A09890";
const HeadHtml = `<head><style>
.unsubscribe-section {
    margin-top: 24px;
    font-size: 0.75rem; 
    color: ${UnsubscribeColor};
}
</style></head>`;
const EmailTemplates = {
    "en": {
        subject: "New tour dates in your area",
        content: `${HeadHtml}
        <body><p>Hello,</p>
        <p>New tour dates have been added in the {{fanPlace}} area.</p>
        <ul>
          <li><strong>Who:</strong> {{performerName}}</li>
          <li><strong>Where:</strong> {{tourPlace}}</li>
          <li><strong>When:</strong> {{dateRange}}</li>
        </ul>
        <p>View {{performerName}}'s page: <a href="{{performerPageUrl}}">{{performerPageUrl}}</a></p>
        <p class="unsubscribe-section">
          You received this email because you subscribed to location alerts for {{performerName}}.<br>
          <a href="{{unsubscribeUrl}}" style="color: ${UnsubscribeColor};">Unsubscribe</a>
        </p></body>`
    },
    "fr": {
          subject: "Nouvelles dates de tournée près de chez vous",
          content: `${HeadHtml}
          <body><p>Bonjour,</p>
          <p>De nouvelles dates de tournée ont été ajoutées dans la région de {{fanPlace}}.</p>
          <ul>
            <li><strong>Qui :</strong> {{performerName}}</li>
            <li><strong>Où :</strong> {{tourPlace}}</li>
            <li><strong>Quand :</strong> {{dateRange}}</li>
          </ul>
          <p>Consulter la page de {{performerName}} : <a href="{{performerPageUrl}}">{{performerPageUrl}}</a></p>
          <p class="unsubscribe-section">
            Vous avez reçu cet e-mail car vous êtes abonné(e) aux alertes de proximité pour {{performerName}}.<br>
            <a href="{{unsubscribeUrl}}" style="color: ${UnsubscribeColor};">Se désabonner</a>
          </p></body>`
      }
}
export default EmailTemplates;