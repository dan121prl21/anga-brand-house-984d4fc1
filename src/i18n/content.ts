import type { Lang } from '@/lib/types'
import type { ServiceCategory, ServiceId, TaskId } from '@/data/services'

type SiteCopy = {
  nav: string[]
  heroKicker: string
  title: string
  subtitle: string
  heroImageAlt: string
  quote: string
  quoteShort: string
  discoverServices: string
  contactLink: string
  whatsapp: string
  call: string
  language: string
  categories: Record<ServiceCategory, string>
  categoryDescriptions: Record<ServiceCategory, string>
  specializedCategory: string
  specializedDescription: string
  categorySwitcherLabel: string
  categoryExplore: string
  servicesHeading: string
  servicesIntro: string
  serviceDescriptions: Record<ServiceId, string>
  selectService: string
  removeService: string
  selectedTag: string
  aboutKicker: string
  aboutHeading: string
  aboutText: string
  aboutImageAlt: string
  whyHeading: string
  whyPoints: string[]
  selectionKicker: string
  selectionHeading: string
  selectionIntro: string
  selectionCount: { one: string; many: string }
  selectionHelp: string
  selectionAdd: string
  selectionEmpty: string
  selectionContinue: string
  reviewHeading: string
  reviewIntro: string
  summaryHeading: string
  summaryButton: string
  summaryRemove: string
  quoteKicker: string
  quoteHeading: string
  quoteIntro: string
  quoteBackToSelection: string
  galleryKicker: string
  galleryHeading: string
  galleryIntro: string
  galleryImageAlt: string
  illustrativeLabel: string
  contactKicker: string
  contactHeading: string
  contactText: string
  contactLocation: string
  footerText: string
  privacy: string
  terms: string
  form: {
    servicesHeading: string
    servicesHelp: string
    selectedServices: string
    noSelectedServices: string
    serviceRequired: string
    serviceCount: string
    detailsHeading: string
    contactHeading: string
    messageHeading: string
    confirmationHeading: string
    name: string
    company: string
    email: string
    phone: string
    location: string
    size: string
    frequency: string
    date: string
    tasks: string
    tasksHelp: string
    tasksUnavailable: string
    message: string
    consent: string
    send: string
    sending: string
    success: string
    error: string
    required: string
    phoneMin: string
    messageMin: string
    consentRequired: string
    invalidEmail: string
    select: string
    summary: string
    tasksCount: string
    frequencyOptions: Record<'once' | 'weekly' | 'biweekly' | 'monthly' | 'tbd', string>
    removeService: string
    privacyLink: string
    termsLink: string
  }
  taskLabels: Record<TaskId, string>
}

export const content: Record<Lang, SiteCopy> = {
  fr: {
    nav: ['Accueil', 'Services', 'Devis', 'Contact'],
    heroKicker: 'ENTRETIEN PROFESSIONNEL, AU QUOTIDIEN',
    title: 'Des espaces soignés.\nUn quotidien plus léger.',
    subtitle: 'ANGA prend soin des maisons, des commerces et des lieux de travail avec une attention constante aux détails.',
    heroImageAlt: 'Une professionnelle du nettoyage entretient les fenêtres d’un espace de travail lumineux.',
    quote: 'Demander une estimation',
    quoteShort: 'Devis',
    discoverServices: 'Découvrir nos services',
    contactLink: 'Nous contacter',
    whatsapp: 'WhatsApp',
    call: 'Appeler',
    language: 'Langue',
    categories: { residential: 'Résidentiel', commercial: 'Commercial', windows: 'Fenêtres', gutters: 'Gouttières et descentes' },
    categoryDescriptions: {
      residential: 'Des maisons et appartements accueillants, entretenus avec soin.',
      commercial: 'Des espaces de travail nets, prêts à accueillir vos équipes.',
      windows: 'Des fenêtres intérieures ou extérieures, choisies séparément.',
      gutters: 'Le nettoyage des gouttières et des descentes pluviales.',
    },
    specializedCategory: 'Spécialisé',
    specializedDescription: 'Des services de fenêtres et de gouttières adaptés à vos besoins.',
    categorySwitcherLabel: 'Choisir une catégorie de services',
    categoryExplore: 'Explorer {category}',
    servicesHeading: 'Votre demande, à votre façon',
    servicesIntro: 'Choisissez une catégorie pour découvrir les interventions, puis sélectionnez exactement ce dont vous avez besoin.',
    serviceDescriptions: {
      houses: 'Un entretien régulier ou ponctuel, adapté à la vie de votre maison.',
      apartments: 'Un nettoyage attentif des appartements et de leurs espaces de vie.',
      offices: 'Des bureaux propres et agréables pour vos équipes et vos visiteurs.',
      supermarkets: 'Un entretien structuré pour les espaces de vente et les zones communes.',
      interior_windows: 'Pour des vitres intérieures nettes, sans traces.',
      exterior_windows: 'Pour raviver les vitres et vitrines côté extérieur.',
      gutter_cleaning: 'Retrait des feuilles et débris qui s’accumulent dans les gouttières.',
      downspout_cleaning: 'Dégagement des descentes pour favoriser l’écoulement de l’eau.',
    },
    selectService: 'Sélectionner {service}',
    removeService: 'Retirer {service} de la sélection',
    selectedTag: 'Sélectionné',
    aboutKicker: 'LA QUALITÉ DANS LES DÉTAILS',
    aboutHeading: 'Un service attentif, pensé autour de vos besoins.',
    aboutText: 'Basés à Blainville, au Québec, nous prenons soin des espaces résidentiels et commerciaux. Chaque lieu a son rythme et ses priorités : nous prenons le temps de comprendre les vôtres afin de proposer un entretien simple et adapté.',
    aboutImageAlt: 'Photographie illustrative d’un espace résidentiel lumineux.',
    whyHeading: 'Ce qui guide notre approche',
    whyPoints: ['Des interventions adaptées à chaque espace', 'Une attention portée aux détails et aux surfaces', 'Une communication claire, du premier contact au suivi'],
    selectionKicker: 'DÉCOUVREZ NOS SERVICES',
    selectionHeading: 'Composez votre sélection de services',
    selectionIntro: 'Explorez les catégories et choisissez les services qui correspondent à vos besoins. Vous pouvez en combiner plusieurs.',
    selectionCount: { one: 'service sélectionné', many: 'services sélectionnés' },
    selectionHelp: 'Explorez plusieurs catégories; vos choix restent enregistrés pendant votre parcours.',
    selectionAdd: 'Ajouter ce service',
    selectionEmpty: 'Sélectionnez au moins un service pour préparer votre demande.',
    selectionContinue: 'Continuer avec ma sélection',
    reviewHeading: 'Vérifiez votre sélection',
    reviewIntro: 'Confirmez les services qui correspondent à vos besoins avant de demander une estimation.',
    summaryHeading: 'Ma sélection',
    summaryButton: 'Ma sélection',
    summaryRemove: 'Retirer ce service',
    quoteKicker: 'PARLONS DE VOTRE ESPACE',
    quoteHeading: 'Recevez une estimation adaptée',
    quoteIntro: 'Les services sélectionnés sont déjà repris ci-dessous. Complétez les informations pour préparer votre demande.',
    quoteBackToSelection: 'Revoir les services',
    galleryKicker: 'UN REGARD SUR NOTRE TRAVAIL',
    galleryHeading: 'Des espaces propres, prêts à vivre',
    galleryIntro: 'Chaque intervention commence par un espace et un besoin qui lui sont propres.',
    galleryImageAlt: 'Images à titre illustratif; elles ne représentent pas nécessairement des réalisations d’ANGA.',
    illustrativeLabel: 'Image illustrative',
    contactKicker: 'NOUS SOMMES À VOTRE ÉCOUTE',
    contactHeading: 'Parlons de votre prochain entretien.',
    contactText: 'Écrivez-nous ou appelez-nous pour discuter de vos besoins et trouver la bonne approche.',
    contactLocation: 'Blainville, Québec, Canada.',
    footerText: 'Des espaces mieux entretenus, avec attention et constance.',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    form: {
      servicesHeading: 'Services sélectionnés',
      servicesHelp: 'Votre sélection est reprise ici. Revenez aux services pour la modifier.',
      selectedServices: 'Services choisis',
      noSelectedServices: 'Aucun service sélectionné pour le moment.',
      serviceRequired: 'Choisissez au moins un service pour continuer.',
      serviceCount: 'services',
      detailsHeading: 'Informations sur le service',
      contactHeading: 'Vos coordonnées',
      messageHeading: 'Détails et priorités',
      confirmationHeading: 'Confirmation',
      name: 'Nom complet',
      company: 'Entreprise (facultatif)',
      email: 'Adresse courriel',
      phone: 'Téléphone',
      location: 'Ville ou code postal',
      size: 'Superficie approximative (facultatif)',
      frequency: 'Fréquence souhaitée',
      date: 'Date souhaitée (facultatif)',
      tasks: 'Zones ou tâches à prioriser (facultatif)',
      tasksHelp: 'Les services spécialisés précisent déjà le type d’intervention choisi.',
      tasksUnavailable: 'Les options de tâches apparaîtront lorsque vous aurez choisi un service résidentiel ou commercial.',
      message: 'Message complémentaire',
      consent: 'J’accepte que mes renseignements soient utilisés pour répondre à cette demande.',
      send: 'Envoyer ma demande',
      sending: 'Envoi en cours…',
      success: 'Votre demande a bien été envoyée. Nous vous contacterons sous peu.',
      error: 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.',
      required: 'Ce champ est obligatoire.',
      phoneMin: 'Saisissez un numéro de téléphone valide.',
      messageMin: 'Le message doit contenir au moins 10 caractères.',
      consentRequired: 'Votre accord est nécessaire pour envoyer la demande.',
      invalidEmail: 'Saisissez une adresse courriel valide.',
      select: 'Choisissez une option.',
      summary: 'Votre demande',
      tasksCount: 'priorités',
      frequencyOptions: { once: 'Une fois', weekly: 'Chaque semaine', biweekly: 'Toutes les deux semaines', monthly: 'Chaque mois', tbd: 'À déterminer' },
      removeService: 'Retirer {service}',
      privacyLink: 'Politique de confidentialité',
      termsLink: 'Conditions d’utilisation',
    },
    taskLabels: {
      kitchen: 'Cuisine', bathrooms: 'Salles de bain', living_areas: 'Aires de vie', bedrooms: 'Chambres', floors: 'Planchers', dusting: 'Époussetage',
      common_areas: 'Aires communes', meeting_rooms: 'Salles de réunion', restrooms: 'Toilettes', breakrooms: 'Cuisinettes', high_touch_surfaces: 'Surfaces fréquemment touchées',
      interior_windows: 'Fenêtres intérieures', exterior_windows: 'Fenêtres extérieures', gutters: 'Gouttières', downspouts: 'Descentes pluviales',
    },
  },
  en: {
    nav: ['Home', 'Services', 'Quote', 'Contact'],
    heroKicker: 'PROFESSIONAL CARE, EVERY DAY',
    title: 'Well-kept spaces.\nA lighter everyday.',
    subtitle: 'ANGA cares for homes, businesses, and workplaces with a consistent eye for detail.',
    heroImageAlt: 'A cleaning professional caring for the windows in a bright workspace.',
    quote: 'Request an estimate',
    quoteShort: 'Quote',
    discoverServices: 'Discover our services',
    contactLink: 'Contact us',
    whatsapp: 'WhatsApp',
    call: 'Call',
    language: 'Language',
    categories: { residential: 'Residential', commercial: 'Commercial', windows: 'Windows', gutters: 'Gutters and downspouts' },
    categoryDescriptions: {
      residential: 'Welcoming homes and apartments, cared for with attention.',
      commercial: 'Clean workplaces ready for your team and visitors.',
      windows: 'Interior or exterior windows, selected separately.',
      gutters: 'Cleaning for gutters and downspouts.',
    },
    specializedCategory: 'Specialized',
    specializedDescription: 'Window and gutter services tailored to your needs.',
    categorySwitcherLabel: 'Choose a service category',
    categoryExplore: 'Explore {category}',
    servicesHeading: 'Your request, your way',
    servicesIntro: 'Choose a category to explore the options, then select exactly what you need.',
    serviceDescriptions: {
      houses: 'Recurring or one-time care tailored to your home.',
      apartments: 'Thoughtful cleaning for apartments and living spaces.',
      offices: 'Clean, comfortable offices for your team and visitors.',
      supermarkets: 'Structured care for retail spaces and shared areas.',
      interior_windows: 'Clear, streak-free interior glass.',
      exterior_windows: 'Refresh windows and storefront glass from the outside.',
      gutter_cleaning: 'Remove leaves and debris that build up in gutters.',
      downspout_cleaning: 'Clear downspouts to help water flow freely.',
    },
    selectService: 'Select {service}',
    removeService: 'Remove {service} from your selection',
    selectedTag: 'Selected',
    aboutKicker: 'QUALITY IN THE DETAILS',
    aboutHeading: 'Considerate service, shaped around your needs.',
    aboutText: 'Based in Blainville, Quebec, we care for residential and commercial spaces. Every place has its own rhythm and priorities, so we take time to understand yours and recommend care that feels simple and appropriate.',
    aboutImageAlt: 'Illustrative photograph of a bright residential space.',
    whyHeading: 'What guides our approach',
    whyPoints: ['Services shaped around each space', 'Careful attention to details and surfaces', 'Clear communication from first contact to follow-up'],
    selectionKicker: 'EXPLORE OUR SERVICES',
    selectionHeading: 'Build your service selection',
    selectionIntro: 'Explore the categories and choose the services that fit your needs. You can combine several options.',
    selectionCount: { one: 'service selected', many: 'services selected' },
    selectionHelp: 'Explore multiple categories; your choices stay with you as you browse.',
    selectionAdd: 'Add this service',
    selectionEmpty: 'Select at least one service to prepare your request.',
    selectionContinue: 'Continue with my selection',
    reviewHeading: 'Review your selection',
    reviewIntro: 'Confirm the services that fit your needs before requesting an estimate.',
    summaryHeading: 'My selection',
    summaryButton: 'My selection',
    summaryRemove: 'Remove this service',
    quoteKicker: 'LET’S TALK ABOUT YOUR SPACE',
    quoteHeading: 'Get an estimate tailored to you',
    quoteIntro: 'Your selected services are already listed below. Add a few details to prepare your request.',
    quoteBackToSelection: 'Review services',
    galleryKicker: 'A LOOK AT OUR WORK',
    galleryHeading: 'Clean spaces, ready to enjoy',
    galleryIntro: 'Every service starts with a space and a need of its own.',
    galleryImageAlt: 'Illustrative images; they do not necessarily show completed ANGA projects.',
    illustrativeLabel: 'Illustrative image',
    contactKicker: 'WE’RE HERE TO HELP',
    contactHeading: 'Let’s talk about your next service.',
    contactText: 'Message or call us to discuss what you need and find the right approach.',
    contactLocation: 'Blainville, Quebec, Canada.',
    footerText: 'Better-kept spaces, with care and consistency.',
    privacy: 'Privacy',
    terms: 'Terms',
    form: {
      servicesHeading: 'Selected services',
      servicesHelp: 'Your selection is shown here. Return to the service list to make changes.',
      selectedServices: 'Selected services',
      noSelectedServices: 'No services selected yet.',
      serviceRequired: 'Choose at least one service to continue.',
      serviceCount: 'services',
      detailsHeading: 'Service information',
      contactHeading: 'Contact information',
      messageHeading: 'Details and priorities',
      confirmationHeading: 'Confirmation',
      name: 'Full name',
      company: 'Company (optional)',
      email: 'Email address',
      phone: 'Phone',
      location: 'City or postal code',
      size: 'Approximate size (optional)',
      frequency: 'Preferred frequency',
      date: 'Preferred date (optional)',
      tasks: 'Areas or tasks to prioritize (optional)',
      tasksHelp: 'Specialized services already identify the type of work you selected.',
      tasksUnavailable: 'Task options appear after you choose a residential or commercial service.',
      message: 'Message',
      consent: 'I agree that my information may be used to respond to this request.',
      send: 'Send my request',
      sending: 'Sending…',
      success: 'Your request was sent. We’ll be in touch shortly.',
      error: 'Your request could not be sent. Check your connection and try again.',
      required: 'This field is required.',
      phoneMin: 'Enter a valid phone number.',
      messageMin: 'Your message must be at least 10 characters long.',
      consentRequired: 'Your consent is required to send this request.',
      invalidEmail: 'Enter a valid email address.',
      select: 'Choose an option.',
      summary: 'Your request',
      tasksCount: 'priorities',
      frequencyOptions: { once: 'One time', weekly: 'Weekly', biweekly: 'Every two weeks', monthly: 'Monthly', tbd: 'To be determined' },
      removeService: 'Remove {service}',
      privacyLink: 'Privacy policy',
      termsLink: 'Terms of use',
    },
    taskLabels: {
      kitchen: 'Kitchen', bathrooms: 'Bathrooms', living_areas: 'Living areas', bedrooms: 'Bedrooms', floors: 'Floors', dusting: 'Dusting',
      common_areas: 'Common areas', meeting_rooms: 'Meeting rooms', restrooms: 'Restrooms', breakrooms: 'Break rooms', high_touch_surfaces: 'High-touch surfaces',
      interior_windows: 'Interior windows', exterior_windows: 'Exterior windows', gutters: 'Gutters', downspouts: 'Downspouts',
    },
  },
  es: {
    nav: ['Inicio', 'Servicios', 'Cotización', 'Contacto'],
    heroKicker: 'CUIDADO PROFESIONAL, CADA DÍA',
    title: 'Espacios cuidados.\nUn día a día más ligero.',
    subtitle: 'ANGA cuida hogares, comercios y lugares de trabajo con atención constante a los detalles.',
    heroImageAlt: 'Una profesional de limpieza atendiendo las ventanas de un espacio de trabajo luminoso.',
    quote: 'Solicitar una cotización',
    quoteShort: 'Cotizar',
    discoverServices: 'Descubre nuestros servicios',
    contactLink: 'Contáctanos',
    whatsapp: 'WhatsApp',
    call: 'Llamar',
    language: 'Idioma',
    categories: { residential: 'Residencial', commercial: 'Comercial', windows: 'Ventanas', gutters: 'Canaletas y bajantes' },
    categoryDescriptions: {
      residential: 'Casas y apartamentos acogedores, cuidados con atención.',
      commercial: 'Espacios de trabajo limpios, listos para recibir a tu equipo.',
      windows: 'Ventanas interiores o exteriores, seleccionadas por separado.',
      gutters: 'Limpieza de canaletas y bajantes pluviales.',
    },
    specializedCategory: 'Especializado',
    specializedDescription: 'Servicios de ventanas y canaletas adaptados a tus necesidades.',
    categorySwitcherLabel: 'Elige una categoría de servicios',
    categoryExplore: 'Explorar {category}',
    servicesHeading: 'TU SOLICITUD, A TU MANERA',
    servicesIntro: 'Elige una categoría para conocer las opciones y selecciona exactamente lo que necesitas.',
    serviceDescriptions: {
      houses: 'Cuidado recurrente o puntual, adaptado a tu hogar.',
      apartments: 'Limpieza cuidadosa de apartamentos y espacios de vida.',
      offices: 'Oficinas limpias y agradables para tu equipo y visitantes.',
      supermarkets: 'Cuidado estructurado para espacios comerciales y áreas comunes.',
      interior_windows: 'Vidrios interiores limpios y sin marcas.',
      exterior_windows: 'Renueva ventanas y vitrinas desde el exterior.',
      gutter_cleaning: 'Retiro de hojas y residuos acumulados en las canaletas.',
      downspout_cleaning: 'Despeje de bajantes para favorecer el flujo del agua.',
    },
    selectService: 'Seleccionar {service}',
    removeService: 'Quitar {service} de la selección',
    selectedTag: 'Seleccionado',
    aboutKicker: 'CALIDAD EN LOS DETALLES',
    aboutHeading: 'Un servicio atento, pensado para tus necesidades.',
    aboutText: 'Con sede en Blainville, Quebec, cuidamos espacios residenciales y comerciales. Cada lugar tiene su propio ritmo y prioridades; nos tomamos el tiempo para conocerlas y proponer un cuidado sencillo y adecuado.',
    aboutImageAlt: 'Fotografía ilustrativa de un espacio residencial luminoso.',
    whyHeading: 'Lo que guía nuestra manera de trabajar',
    whyPoints: ['Servicios adaptados a cada espacio', 'Atención a los detalles y las superficies', 'Comunicación clara desde el primer contacto'],
    selectionKicker: 'EXPLORA LOS SERVICIOS',
    selectionHeading: 'Arma tu selección de servicios',
    selectionIntro: 'Explora las categorías y elige los servicios que necesitas. Puedes combinar varias opciones.',
    selectionCount: { one: 'servicio seleccionado', many: 'servicios seleccionados' },
    selectionHelp: 'Explora varias categorías; tus elecciones se conservan mientras navegas.',
    selectionAdd: 'Agregar este servicio',
    selectionEmpty: 'Selecciona al menos un servicio para preparar tu solicitud.',
    selectionContinue: 'Continuar con mi selección',
    reviewHeading: 'Revisa tu selección',
    reviewIntro: 'Confirma los servicios que necesitas antes de solicitar una cotización.',
    summaryHeading: 'Mi selección',
    summaryButton: 'Mi selección',
    summaryRemove: 'Quitar este servicio',
    quoteKicker: 'HABLEMOS DE TU ESPACIO',
    quoteHeading: 'Recibe una cotización a tu medida',
    quoteIntro: 'Los servicios que elegiste ya aparecen aquí. Completa algunos datos para preparar tu solicitud.',
    quoteBackToSelection: 'Revisar servicios',
    galleryKicker: 'UNA MIRADA A NUESTRO TRABAJO',
    galleryHeading: 'Espacios limpios, listos para disfrutarse',
    galleryIntro: 'Cada servicio comienza con un espacio y una necesidad particular.',
    galleryImageAlt: 'Imágenes ilustrativas; no representan necesariamente trabajos realizados por ANGA.',
    illustrativeLabel: 'Imagen ilustrativa',
    contactKicker: 'ESTAMOS PARA AYUDARTE',
    contactHeading: 'Hablemos de tu próximo servicio.',
    contactText: 'Escríbenos o llámanos para conversar sobre tus necesidades y encontrar la mejor opción.',
    contactLocation: 'Blainville, Quebec, Canadá.',
    footerText: 'Espacios mejor cuidados, con atención y constancia.',
    privacy: 'Privacidad',
    terms: 'Términos',
    form: {
      servicesHeading: 'Servicios seleccionados',
      servicesHelp: 'Tu selección aparece aquí. Vuelve a la lista de servicios para modificarla.',
      selectedServices: 'Servicios elegidos',
      noSelectedServices: 'Todavía no has seleccionado servicios.',
      serviceRequired: 'Elige al menos un servicio para continuar.',
      serviceCount: 'servicios',
      detailsHeading: 'Información del servicio',
      contactHeading: 'Información de contacto',
      messageHeading: 'Detalles y prioridades',
      confirmationHeading: 'Confirmación',
      name: 'Nombre completo',
      company: 'Empresa (opcional)',
      email: 'Correo electrónico',
      phone: 'Teléfono',
      location: 'Ciudad o código postal',
      size: 'Tamaño aproximado (opcional)',
      frequency: 'Frecuencia deseada',
      date: 'Fecha deseada (opcional)',
      tasks: 'Áreas o tareas prioritarias (opcional)',
      tasksHelp: 'Los servicios especializados ya indican el tipo de trabajo elegido.',
      tasksUnavailable: 'Las opciones de tareas aparecerán al elegir un servicio residencial o comercial.',
      message: 'Mensaje',
      consent: 'Acepto que mis datos se utilicen para responder a esta solicitud.',
      send: 'Enviar mi solicitud',
      sending: 'Enviando…',
      success: 'Tu solicitud se envió correctamente. Nos pondremos en contacto pronto.',
      error: 'No se pudo enviar la solicitud. Revisa tu conexión e inténtalo de nuevo.',
      required: 'Este campo es obligatorio.',
      phoneMin: 'Escribe un número de teléfono válido.',
      messageMin: 'El mensaje debe tener al menos 10 caracteres.',
      consentRequired: 'Se requiere tu consentimiento para enviar la solicitud.',
      invalidEmail: 'Escribe un correo electrónico válido.',
      select: 'Elige una opción.',
      summary: 'Tu solicitud',
      tasksCount: 'prioridades',
      frequencyOptions: { once: 'Una vez', weekly: 'Cada semana', biweekly: 'Cada dos semanas', monthly: 'Cada mes', tbd: 'Por definir' },
      removeService: 'Quitar {service}',
      privacyLink: 'Política de privacidad',
      termsLink: 'Términos de uso',
    },
    taskLabels: {
      kitchen: 'Cocina', bathrooms: 'Baños', living_areas: 'Áreas de estar', bedrooms: 'Habitaciones', floors: 'Pisos', dusting: 'Limpieza del polvo',
      common_areas: 'Áreas comunes', meeting_rooms: 'Salas de reuniones', restrooms: 'Sanitarios', breakrooms: 'Cocinetas', high_touch_surfaces: 'Superficies de contacto frecuente',
      interior_windows: 'Ventanas interiores', exterior_windows: 'Ventanas exteriores', gutters: 'Canaletas', downspouts: 'Bajantes',
    },
  },
}
