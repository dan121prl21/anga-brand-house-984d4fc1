import type { Lang } from "@/lib/types";

export const notificationStatuses = ["pending", "sent", "delivered", "failed", "retry_pending"] as const;
export type NotificationStatus = (typeof notificationStatuses)[number];

/** Admin texts for the reference code, additional cleanings, notifications and status history. */
export type AdminTrackingCopy = {
  reference: string;
  searchPlaceholder: string;
  noticeFilter: string;
  noticeFailed: string;
  extras: string;
  extrasNotes: string;
  notification: {
    title: string;
    statuses: Record<NotificationStatus, string>;
    attempts: string;
    lastAttempt: string;
    retry: string;
    retrying: string;
    retryOk: string;
    retryFailed: string;
    retryLimit: string;
    retryBusy: string;
    sentNote: string;
  };
  history: {
    title: string;
    empty: string;
    note: string;
    notePlaceholder: string;
    system: string;
  };
};

export const adminTracking: Record<Lang, AdminTrackingCopy> = {
  fr: {
    reference: "Référence",
    searchPlaceholder: "Nom, courriel, téléphone, entreprise ou code ANGA",
    noticeFilter: "Notification",
    noticeFailed: "Échouées",
    extras: "Nettoyages supplémentaires",
    extrasNotes: "Précisions du client",
    notification: {
      title: "Notification de la demande",
      statuses: {
        pending: "En attente d’envoi",
        sent: "Envoyée",
        delivered: "Remise",
        failed: "Échouée",
        retry_pending: "Nouvel essai en cours",
      },
      attempts: "Essais",
      lastAttempt: "Dernier essai",
      retry: "Renvoyer la notification",
      retrying: "Envoi…",
      retryOk: "La notification a été envoyée.",
      retryFailed: "L’envoi a échoué de nouveau. La demande reste enregistrée.",
      retryLimit: "Nombre maximal d’essais atteint.",
      retryBusy: "Un envoi est déjà en cours ou la notification a déjà été envoyée.",
      sentNote: "« Envoyée » signifie que l’envoi a été accepté, pas que le courriel a été remis.",
    },
    history: {
      title: "Historique des états",
      empty: "Aucun changement d’état pour l’instant.",
      note: "Observation (facultatif)",
      notePlaceholder: "Raison du changement, suite à donner…",
      system: "Système",
    },
  },
  en: {
    reference: "Reference",
    searchPlaceholder: "Name, email, phone, company or ANGA code",
    noticeFilter: "Notification",
    noticeFailed: "Failed",
    extras: "Additional cleaning",
    extrasNotes: "Client’s details",
    notification: {
      title: "Request notification",
      statuses: {
        pending: "Waiting to be sent",
        sent: "Sent",
        delivered: "Delivered",
        failed: "Failed",
        retry_pending: "Retry in progress",
      },
      attempts: "Attempts",
      lastAttempt: "Last attempt",
      retry: "Send the notification again",
      retrying: "Sending…",
      retryOk: "The notification was sent.",
      retryFailed: "Sending failed again. The request stays saved.",
      retryLimit: "Maximum number of attempts reached.",
      retryBusy: "A send is already in progress or the notification was already sent.",
      sentNote: "“Sent” means the send was accepted, not that the email was delivered.",
    },
    history: {
      title: "Status history",
      empty: "No status change yet.",
      note: "Note (optional)",
      notePlaceholder: "Reason for the change, next step…",
      system: "System",
    },
  },
  es: {
    reference: "Referencia",
    searchPlaceholder: "Nombre, correo, teléfono, empresa o código ANGA",
    noticeFilter: "Notificación",
    noticeFailed: "Fallidas",
    extras: "Limpiezas adicionales",
    extrasNotes: "Precisiones del cliente",
    notification: {
      title: "Notificación de la solicitud",
      statuses: {
        pending: "Pendiente de envío",
        sent: "Enviada",
        delivered: "Entregada",
        failed: "Fallida",
        retry_pending: "Reintento en curso",
      },
      attempts: "Intentos",
      lastAttempt: "Último intento",
      retry: "Reenviar la notificación",
      retrying: "Enviando…",
      retryOk: "La notificación se envió.",
      retryFailed: "El envío volvió a fallar. La solicitud sigue guardada.",
      retryLimit: "Se alcanzó el número máximo de intentos.",
      retryBusy: "Ya hay un envío en curso o la notificación ya se envió.",
      sentNote: "«Enviada» significa que el envío fue aceptado, no que el correo fue entregado.",
    },
    history: {
      title: "Historial de estados",
      empty: "Todavía no hay cambios de estado.",
      note: "Observación (opcional)",
      notePlaceholder: "Motivo del cambio, siguiente paso…",
      system: "Sistema",
    },
  },
};
