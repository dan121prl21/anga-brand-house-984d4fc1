import { Link } from "@tanstack/react-router";
import { CurrentYear } from "@/components/site/img";
import { LogoLockup, SiteTools } from "@/components/site/site-shell";
import { flow } from "@/i18n/flow";
import { primaryPhone, whatsappUrl } from "@/lib/contact";
import type { Lang } from "@/lib/types";

type LegalText = { title: string; intro: string; points: string[]; note: string };

export const legalText: Record<"privacy" | "terms", Record<Lang, LegalText>> = {
  privacy: {
    fr: { title: "Confidentialité", intro: "Les renseignements transmis dans le formulaire de demande sont utilisés afin de recevoir, examiner et répondre à votre demande de service.", points: ["Le formulaire peut recueillir votre nom, vos coordonnées, le lieu du service et les détails que vous choisissez de partager.", "Ces renseignements servent à répondre à votre demande et à communiquer avec vous à ce sujet.", "Les renseignements ne sont pas vendus.", "Pour exercer vos droits ou poser une question sur vos renseignements, contactez ANGA par téléphone ou WhatsApp."], note: "Ce texte doit être révisé afin de confirmer sa conformité à la Loi 25 du Québec." },
    en: { title: "Privacy", intro: "Information submitted through the quote form is used to receive, review and respond to your service request.", points: ["The form may collect your name, contact details, service location and details you choose to share.", "This information is used to respond to your request and contact you about it.", "Your information is not sold.", "To exercise your rights or ask a question about your information, contact ANGA by phone or WhatsApp."], note: "This text should be reviewed for compliance with Québec’s Law 25." },
    es: { title: "Privacidad", intro: "Los datos enviados mediante el formulario se utilizan para recibir, revisar y responder a su solicitud de servicio.", points: ["El formulario puede recopilar su nombre, datos de contacto, ubicación del servicio y detalles que decida compartir.", "Esta información se utiliza para responder a su solicitud y comunicarnos con usted al respecto.", "Sus datos no se venden.", "Para ejercer sus derechos o consultar sobre sus datos, contacte a ANGA por teléfono o WhatsApp."], note: "Este texto debe revisarse para confirmar el cumplimiento de la Ley 25 de Quebec." },
  },
  terms: {
    fr: { title: "Conditions d’utilisation", intro: "Ce site présente les services de nettoyage offerts par Groupe Services Entretien ANGA et permet de transmettre une demande de soumission.", points: ["L’envoi du formulaire constitue une demande de renseignements et non une confirmation de service ou de prix.", "Les services disponibles comprennent le nettoyage résidentiel de maisons et d’appartements, le nettoyage commercial de bureaux et de supermarchés, le nettoyage de fenêtres intérieures et extérieures ainsi que le nettoyage de gouttières.", "Les visuels de la galerie sont illustratifs et ne représentent pas des travaux réalisés par ANGA.", "Pour toute question, contactez-nous par téléphone ou WhatsApp."], note: "Les présentes conditions doivent faire l’objet d’une révision juridique." },
    en: { title: "Terms of use", intro: "This website presents the cleaning services offered by Groupe Services Entretien ANGA and lets visitors submit a quote request.", points: ["Submitting the form is a request for information, not a service or price confirmation.", "Available services include residential cleaning for houses and apartments, commercial cleaning for offices and supermarkets, interior and exterior window cleaning, and gutter cleaning.", "Gallery visuals are illustrative and do not depict work completed by ANGA.", "For questions, contact us by phone or WhatsApp."], note: "These terms should be reviewed by legal counsel." },
    es: { title: "Condiciones de uso", intro: "Este sitio presenta los servicios de limpieza de Groupe Services Entretien ANGA y permite enviar una solicitud de cotización.", points: ["Enviar el formulario es una solicitud de información, no una confirmación del servicio ni del precio.", "Los servicios incluyen limpieza residencial de casas y apartamentos, limpieza comercial de oficinas y supermercados, limpieza de ventanas interiores y exteriores y limpieza de canaletas.", "Las imágenes de la galería son ilustrativas y no representan trabajos realizados por ANGA.", "Si tiene preguntas, contáctenos por teléfono o WhatsApp."], note: "Estas condiciones deben someterse a revisión legal." },
  },
};

export function LegalPage({ lang, kind }: { lang: Lang; kind: "privacy" | "terms" }) {
  const current = legalText[kind][lang];
  return (
    <main className="legal-shell">
      <header className="legal-header">
        <Link to="/$lang" params={{ lang }} aria-label={flow[lang].home}>
          <LogoLockup lang={lang} />
        </Link>
        <div className="legal-header-actions">
          <SiteTools lang={lang} />
          <Link className="text-link" to="/$lang" params={{ lang }}>
            {flow[lang].backHome}
          </Link>
        </div>
      </header>
      <article className="legal-content">
        <p className="eyebrow">GROUPE SERVICES ENTRETIEN ANGA</p>
        <h1>{current.title}</h1>
        <p className="legal-intro">{current.intro}</p>
        <ul>
          {current.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="legal-note">{current.note}</p>
        <div className="legal-contact">
          <a href={`tel:${primaryPhone.tel}`}>{primaryPhone.display}</a>
          <a href={whatsappUrl(lang)} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </div>
      </article>
      <footer className="legal-footer">
        © <CurrentYear /> GROUPE SERVICES ENTRETIEN ANGA
      </footer>
    </main>
  );
}
