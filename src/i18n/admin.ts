import type { Lang } from "@/lib/types";

export const quoteStatuses = [
  "new",
  "reviewing",
  "contacted",
  "quote_sent",
  "accepted",
  "rejected",
] as const;
export type QuoteStatus = (typeof quoteStatuses)[number];

/** Texts of the private administration area. */
export type AdminCopy = {
  title: string;
  subtitle: string;
  signOut: string;
  viewSite: string;
  statuses: Record<QuoteStatus, string>;
  stats: Record<QuoteStatus | "total", string>;
  filters: {
    search: string;
    searchPlaceholder: string;
    searchButton: string;
    status: string;
    service: string;
    sort: string;
    all: string;
    newest: string;
    oldest: string;
    clear: string;
  };
  table: {
    date: string;
    client: string;
    contact: string;
    services: string;
    status: string;
    open: string;
    empty: string;
    loading: string;
    error: string;
    retry: string;
    results: string;
    previous: string;
    next: string;
    page: string;
  };
  detail: {
    title: string;
    close: string;
    received: string;
    contact: string;
    company: string;
    email: string;
    phone: string;
    location: string;
    language: string;
    request: string;
    services: string;
    size: string;
    frequency: string;
    date: string;
    message: string;
    photos: string;
    noPhotos: string;
    openPhoto: string;
    status: string;
    save: string;
    saving: string;
    saved: string;
    saveError: string;
    notFound: string;
  };
  login: {
    title: string;
    intro: string;
    email: string;
    password: string;
    submit: string;
    submitting: string;
    invalid: string;
    accessLink: string;
    accessTitle: string;
    accessIntro: string;
    accessSubmit: string;
    accessSent: string;
    accessError: string;
    backToLogin: string;
  };
  password: {
    title: string;
    intro: string;
    newPassword: string;
    confirm: string;
    submit: string;
    tooShort: string;
    mismatch: string;
    error: string;
    expired: string;
    checking: string;
  };
  forbidden: { title: string; text: string };
};

export const admin: Record<Lang, AdminCopy> = {
  fr: {
    title: "Administration",
    subtitle: "Demandes de soumission",
    signOut: "Se déconnecter",
    viewSite: "Voir le site",
    statuses: {
      new: "Nouvelle",
      reviewing: "En révision",
      contacted: "Client contacté",
      quote_sent: "Soumission envoyée",
      accepted: "Acceptée",
      rejected: "Refusée",
    },
    stats: {
      total: "Total des demandes",
      new: "Nouvelles demandes",
      reviewing: "En révision",
      contacted: "Clients contactés",
      quote_sent: "Soumissions envoyées",
      accepted: "Demandes acceptées",
      rejected: "Demandes refusées",
    },
    filters: {
      search: "Rechercher",
      searchPlaceholder: "Nom, courriel, téléphone ou entreprise",
      searchButton: "Rechercher",
      status: "État",
      service: "Type de service",
      sort: "Trier par date",
      all: "Tous",
      newest: "Plus récentes d’abord",
      oldest: "Plus anciennes d’abord",
      clear: "Effacer les filtres",
    },
    table: {
      date: "Date",
      client: "Client",
      contact: "Coordonnées",
      services: "Services",
      status: "État",
      open: "Voir le détail",
      empty: "Aucune demande ne correspond à ces critères.",
      loading: "Chargement des demandes…",
      error: "Les demandes n’ont pas pu être chargées.",
      retry: "Réessayer",
      results: "{count} demande(s)",
      previous: "Précédent",
      next: "Suivant",
      page: "Page {page} sur {pages}",
    },
    detail: {
      title: "Détail de la demande",
      close: "Fermer",
      received: "Reçue le",
      contact: "Coordonnées",
      company: "Entreprise",
      email: "Courriel",
      phone: "Téléphone",
      location: "Ville ou code postal",
      language: "Langue",
      request: "Demande",
      services: "Services sélectionnés",
      size: "Superficie",
      frequency: "Fréquence",
      date: "Date souhaitée",
      message: "Message du client",
      photos: "Photos jointes",
      noPhotos: "Aucune photo jointe.",
      openPhoto: "Ouvrir la photo",
      status: "État de la demande",
      save: "Enregistrer l’état",
      saving: "Enregistrement…",
      saved: "État mis à jour.",
      saveError: "L’état n’a pas pu être mis à jour.",
      notFound: "Cette demande est introuvable.",
    },
    login: {
      title: "Espace administrateur",
      intro: "Accès réservé à l’équipe ANGA.",
      email: "Adresse courriel",
      password: "Mot de passe",
      submit: "Se connecter",
      submitting: "Connexion…",
      invalid: "Courriel ou mot de passe incorrect.",
      accessLink: "Premier accès ou mot de passe oublié?",
      accessTitle: "Recevoir un lien d’accès",
      accessIntro: "Saisissez le courriel autorisé. Un lien pour créer ou réinitialiser le mot de passe y sera envoyé.",
      accessSubmit: "Envoyer le lien",
      accessSent: "Si ce courriel est autorisé, un lien vient d’y être envoyé. Vérifiez votre boîte de réception.",
      accessError: "La demande n’a pas pu être traitée. Réessayez dans quelques minutes.",
      backToLogin: "Retour à la connexion",
    },
    password: {
      title: "Choisir un mot de passe",
      intro: "Définissez le mot de passe de votre compte administrateur.",
      newPassword: "Nouveau mot de passe",
      confirm: "Confirmer le mot de passe",
      submit: "Enregistrer le mot de passe",
      tooShort: "Le mot de passe doit contenir au moins 8 caractères.",
      mismatch: "Les deux mots de passe ne correspondent pas.",
      error: "Le mot de passe n’a pas pu être enregistré. Essayez-en un autre.",
      expired: "Ce lien n’est plus valide. Demandez un nouveau lien depuis la page de connexion.",
      checking: "Vérification du lien…",
    },
    forbidden: {
      title: "Accès non autorisé",
      text: "Ce compte n’a pas accès à l’administration.",
    },
  },
  en: {
    title: "Administration",
    subtitle: "Quote requests",
    signOut: "Sign out",
    viewSite: "View site",
    statuses: {
      new: "New",
      reviewing: "Under review",
      contacted: "Client contacted",
      quote_sent: "Quote sent",
      accepted: "Accepted",
      rejected: "Rejected",
    },
    stats: {
      total: "Total requests",
      new: "New requests",
      reviewing: "Under review",
      contacted: "Clients contacted",
      quote_sent: "Quotes sent",
      accepted: "Accepted requests",
      rejected: "Rejected requests",
    },
    filters: {
      search: "Search",
      searchPlaceholder: "Name, email, phone or company",
      searchButton: "Search",
      status: "Status",
      service: "Type of service",
      sort: "Sort by date",
      all: "All",
      newest: "Newest first",
      oldest: "Oldest first",
      clear: "Clear filters",
    },
    table: {
      date: "Date",
      client: "Client",
      contact: "Contact",
      services: "Services",
      status: "Status",
      open: "View details",
      empty: "No request matches these filters.",
      loading: "Loading requests…",
      error: "The requests could not be loaded.",
      retry: "Try again",
      results: "{count} request(s)",
      previous: "Previous",
      next: "Next",
      page: "Page {page} of {pages}",
    },
    detail: {
      title: "Request details",
      close: "Close",
      received: "Received on",
      contact: "Contact details",
      company: "Company",
      email: "Email",
      phone: "Phone",
      location: "City or postal code",
      language: "Language",
      request: "Request",
      services: "Selected services",
      size: "Area",
      frequency: "Frequency",
      date: "Preferred date",
      message: "Client message",
      photos: "Photos attached",
      noPhotos: "No photos attached.",
      openPhoto: "Open photo",
      status: "Request status",
      save: "Save status",
      saving: "Saving…",
      saved: "Status updated.",
      saveError: "The status could not be updated.",
      notFound: "This request could not be found.",
    },
    login: {
      title: "Administrator area",
      intro: "Access reserved for the ANGA team.",
      email: "Email address",
      password: "Password",
      submit: "Sign in",
      submitting: "Signing in…",
      invalid: "Incorrect email or password.",
      accessLink: "First access or forgot your password?",
      accessTitle: "Get an access link",
      accessIntro: "Enter the authorised email. A link to create or reset the password will be sent to it.",
      accessSubmit: "Send the link",
      accessSent: "If this email is authorised, a link has just been sent to it. Check your inbox.",
      accessError: "The request could not be processed. Try again in a few minutes.",
      backToLogin: "Back to sign in",
    },
    password: {
      title: "Choose a password",
      intro: "Set the password of your administrator account.",
      newPassword: "New password",
      confirm: "Confirm password",
      submit: "Save password",
      tooShort: "The password must have at least 8 characters.",
      mismatch: "The two passwords do not match.",
      error: "The password could not be saved. Try a different one.",
      expired: "This link is no longer valid. Request a new one from the sign-in page.",
      checking: "Checking the link…",
    },
    forbidden: {
      title: "Access not authorised",
      text: "This account does not have access to the administration area.",
    },
  },
  es: {
    title: "Administración",
    subtitle: "Solicitudes de cotización",
    signOut: "Cerrar sesión",
    viewSite: "Ver el sitio",
    statuses: {
      new: "Nueva",
      reviewing: "En revisión",
      contacted: "Contactado",
      quote_sent: "Cotización enviada",
      accepted: "Aceptada",
      rejected: "Rechazada",
    },
    stats: {
      total: "Total de cotizaciones",
      new: "Nuevas solicitudes",
      reviewing: "En revisión",
      contacted: "Clientes contactados",
      quote_sent: "Cotizaciones enviadas",
      accepted: "Solicitudes aceptadas",
      rejected: "Solicitudes rechazadas",
    },
    filters: {
      search: "Buscar",
      searchPlaceholder: "Nombre, correo, teléfono o empresa",
      searchButton: "Buscar",
      status: "Estado",
      service: "Tipo de servicio",
      sort: "Ordenar por fecha",
      all: "Todos",
      newest: "Más recientes primero",
      oldest: "Más antiguas primero",
      clear: "Borrar filtros",
    },
    table: {
      date: "Fecha",
      client: "Cliente",
      contact: "Contacto",
      services: "Servicios",
      status: "Estado",
      open: "Ver detalle",
      empty: "Ninguna solicitud coincide con estos filtros.",
      loading: "Cargando solicitudes…",
      error: "No se pudieron cargar las solicitudes.",
      retry: "Reintentar",
      results: "{count} solicitud(es)",
      previous: "Anterior",
      next: "Siguiente",
      page: "Página {page} de {pages}",
    },
    detail: {
      title: "Detalle de la solicitud",
      close: "Cerrar",
      received: "Recibida el",
      contact: "Datos de contacto",
      company: "Empresa",
      email: "Correo",
      phone: "Teléfono",
      location: "Ciudad o código postal",
      language: "Idioma",
      request: "Solicitud",
      services: "Servicios seleccionados",
      size: "Superficie",
      frequency: "Frecuencia",
      date: "Fecha preferida",
      message: "Mensaje del cliente",
      photos: "Fotos adjuntas",
      noPhotos: "No hay fotos adjuntas.",
      openPhoto: "Abrir la foto",
      status: "Estado de la solicitud",
      save: "Guardar estado",
      saving: "Guardando…",
      saved: "Estado actualizado.",
      saveError: "No se pudo actualizar el estado.",
      notFound: "No se encontró esta solicitud.",
    },
    login: {
      title: "Área de administración",
      intro: "Acceso reservado al equipo de ANGA.",
      email: "Correo electrónico",
      password: "Contraseña",
      submit: "Iniciar sesión",
      submitting: "Ingresando…",
      invalid: "Correo o contraseña incorrectos.",
      accessLink: "¿Primer acceso u olvidaste la contraseña?",
      accessTitle: "Recibir un enlace de acceso",
      accessIntro: "Escribe el correo autorizado. Se enviará allí un enlace para crear o restablecer la contraseña.",
      accessSubmit: "Enviar el enlace",
      accessSent: "Si este correo está autorizado, se acaba de enviar un enlace. Revisa tu bandeja de entrada.",
      accessError: "No se pudo procesar la solicitud. Inténtalo de nuevo en unos minutos.",
      backToLogin: "Volver a iniciar sesión",
    },
    password: {
      title: "Elegir una contraseña",
      intro: "Define la contraseña de tu cuenta de administrador.",
      newPassword: "Nueva contraseña",
      confirm: "Confirmar contraseña",
      submit: "Guardar contraseña",
      tooShort: "La contraseña debe tener al menos 8 caracteres.",
      mismatch: "Las dos contraseñas no coinciden.",
      error: "No se pudo guardar la contraseña. Prueba con otra.",
      expired: "Este enlace ya no es válido. Solicita uno nuevo desde la página de inicio de sesión.",
      checking: "Comprobando el enlace…",
    },
    forbidden: {
      title: "Acceso no autorizado",
      text: "Esta cuenta no tiene acceso a la administración.",
    },
  },
};
