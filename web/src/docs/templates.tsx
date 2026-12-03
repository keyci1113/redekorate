import { Activity, Bug, Crosshair, FileCode2, FlaskConical, ListTodo, ScanEye, TrendingUp, Vote, Accessibility, BadgeCheck, BookMarked, Fingerprint, History, MessageSquareQuote, PackageCheck, PersonStanding, Presentation, BookOpenCheck, Timer, Brain, Lightbulb, PenTool, Briefcase, ClipboardList, Compass, Eye, FileText, Gauge, Heart, LayoutGrid, Map, MessagesSquare, Network, NotebookPen, Route, ScanSearch, UserRound, UsersRound, Workflow } from "lucide-react";
import type { DocCategory, DocData, DocTemplate, Entry, Note, RowGroup } from "./types";
import type { Lang } from "../lib/i18n";
import { uid } from "../lib/hooks";
import { P_COLORS } from "./Affinity";
import { defaultLists, emptyTimeStudy, type TimeStudyData } from "./timeStudyModel";
import type { LinkItem } from "./linkEmbed";

const L = (lang: Lang, es: string, en: string) => (lang === "en" ? en : es);
const notes = (...xs: string[]): Note[] => xs.map((text) => ({ id: uid(), text }));
const entries = (...xs: [string, string][]): Entry[] => xs.map(([name, body]) => ({ id: uid(), name, body }));
const rows = (labels: string[], kind: "text" | "yesno" = "text", answers: string[] = []) =>
  labels.map((label, i) => ({ id: uid(), label, kind, answer: answers[i] ?? "", yes: null }));

export const DOC_CATEGORIES: { id: DocCategory; blurb: string }[] = [
  { id: "Planeación", blurb: "Define el problema, las hipótesis y el plan antes de investigar" },
  { id: "Personas", blurb: "Describe para quién estás diseñando" },
  { id: "Mapas y síntesis", blurb: "Convierte lo que aprendiste en algo que el equipo entienda" },
  { id: "Campo y entrevistas", blurb: "Guías y formatos para observar y entrevistar" },
  { id: "Evaluación", blurb: "Mide qué tan bien funciona tu diseño" },
  { id: "Diseño", blurb: "Revisa, critica, comparte y entrega el diseño con un mismo estándar" },
];

// ───────────────────────────────────────── Planeación
const blueprint: DocTemplate = {
  kind: "ux_blueprint", name: "UX Project Blueprint", category: "Planeación", icon: <ClipboardList size={18} />,
  description: "Planeación de la investigación: problema, datos duros, hipótesis, actividades de UX, entregables y métricas.",
  purpose: "Para planear un proyecto de UX, empieza haciéndote las preguntas correctas",
  question: "¿Qué sabes del problema que quieres resolver y qué se necesita hacer para resolverlo?",
  instructions: ["Contesta las preguntas de cada cuadrante", "Toma tu tiempo para reflexionar en cada una", "Escribe tus ideas en forma de bullet points"],
  sections: [
    { id: "problem", type: "list", title: "Problema supuesto", prompt: "¿Qué problema estamos resolviendo? ¿Cómo se presenta el problema?", span: 12 },
    { id: "data", type: "list", title: "Datos duros", prompt: "¿Cómo sabemos que el problema existe? ¿Qué evidencias tenemos?", span: 6 },
    { id: "questions", type: "list", title: "Preguntas sobresalientes", prompt: "¿Qué no sabemos del problema? ¿Qué otros datos necesitamos?", span: 6 },
    { id: "ideal", type: "list", title: "Escenario ideal", prompt: "¿Cómo se ve este problema una vez resuelto? ¿Cuál es la solución ideal?", span: 6 },
    { id: "activities", type: "list", title: "Actividades de UX", prompt: "¿Qué actividades de UX nos ayudan a llegar a la solución ideal? ¿Qué metodologías resuelven el problema?", span: 6 },
    { id: "hypothesis", type: "list", title: "Hipótesis", prompt: "¿Qué indicador nos diría que resolvimos el problema? ¿Qué pasaría si aplicáramos determinada solución?", span: 6 },
    { id: "objectives", type: "list", title: "Objetivos", prompt: "¿Qué queremos lograr con esas actividades? ¿Cómo se ven una vez terminadas?", span: 6 },
    { id: "tasks", type: "list", title: "Tareas", prompt: "¿Qué tareas operativas necesitamos realizar? ¿Qué requerimientos son indispensables?", span: 6 },
    { id: "deliverables", type: "list", title: "Entregables", prompt: "¿Qué documentos resultarán de las actividades? ¿Cómo comunicaremos los resultados?", span: 6 },
    { id: "metrics", type: "list", title: "Métricas", prompt: "¿Cómo podemos medir las mejoras en términos de negocio? ¿Cómo medimos el éxito?", span: 6 },
    { id: "value", type: "list", title: "Valor", prompt: "¿Cuál es el beneficio general para el producto? ¿Qué principios de UX aportan estas mejoras?", span: 6 },
  ],
  example: (lang) => lang === "en" ? {
    problem: ["Users struggle to understand their fitness, recovery and wellness data because it is scattered across apps and sections.", "Tablet users need a dashboard that uses the larger screen with clear hierarchy, rich visuals and easy navigation."],
    data: ["Many wellness apps separate activity, workouts, sleep and recovery into different screens, making the experience feel fragmented.", "Users rely on progress indicators, streaks and goal completion to stay motivated."],
    questions: ["Which dashboard information is most valuable during the daily routine?", "Do users prefer a performance-focused experience, a wellness-focused one, or a balance?", "How do tablet users physically interact with the app during workouts?"],
    ideal: ["Users open PulseUp and immediately understand their wellness status and recommended next action.", "The dashboard feels calm, motivating and easy to scan."],
    activities: ["Competitive analysis of fitness and wellness dashboards", "User persona for tablet fitness users", "Information architecture and user flows", "Low- and high-fidelity design", "Usability testing of navigation and dashboard clarity"],
    hypothesis: ["If PulseUp brings activity, workout plans, recovery and recommendations into one dashboard, users will understand their daily status faster.", "If recovery insights are integrated with workout suggestions, users will make better training decisions."],
    objectives: ["Design a tablet-first dashboard that clearly presents daily wellness information", "Create a smooth flow for the Workout Plans category"],
    tasks: ["Define the product concept and main user need", "Create the dashboard layout for tablet", "Design the Workout Plans flow"],
    deliverables: ["UX Project Blueprint", "Dashboard high-fidelity design", "Workout Plans user flow", "Presentation deck"],
    metrics: ["Dashboard engagement rate", "Workout completion rate", "Retention after 7, 14 and 30 days", "Reduction in time needed to find key information"],
    value: ["A unified experience to balance fitness, recovery and wellness", "UX principles: clarity, consistency, visual hierarchy, accessibility, progressive disclosure"],
  } : {
    problem: ["Los usuarios tienen dificultad para entender sus datos de actividad, recuperación y bienestar porque están dispersos en distintas apps y secciones.", "Quienes usan tablet necesitan un dashboard que aproveche la pantalla grande, con jerarquía clara y navegación sencilla."],
    data: ["Muchas apps de bienestar separan actividad, entrenamientos, sueño y recuperación en pantallas distintas; la experiencia se siente fragmentada.", "Los usuarios dependen de indicadores de progreso, rachas y metas para mantenerse motivados."],
    questions: ["¿Qué información del dashboard es más valiosa en la rutina diaria?", "¿Prefieren una experiencia enfocada en rendimiento, en bienestar o en un balance?", "¿Cómo interactúan físicamente con la tablet durante el entrenamiento?"],
    ideal: ["El usuario abre PulseUp y entiende de inmediato su estado y la siguiente acción recomendada.", "El dashboard se siente tranquilo, motivador y fácil de escanear."],
    activities: ["Análisis competitivo de dashboards de fitness y bienestar", "User persona de usuarios de tablet", "Arquitectura de información y user flows", "Diseño de baja y alta fidelidad", "Pruebas de usabilidad de navegación y claridad del dashboard"],
    hypothesis: ["Si PulseUp reúne actividad, planes de entrenamiento, recuperación y recomendaciones en un solo dashboard, los usuarios entenderán su estado diario más rápido.", "Si la recuperación se integra con las sugerencias de entrenamiento, tomarán mejores decisiones."],
    objectives: ["Diseñar un dashboard pensado para tablet que presente con claridad la información diaria", "Crear un flujo fluido para la categoría Planes de entrenamiento"],
    tasks: ["Definir el concepto del producto y la necesidad principal", "Crear el layout del dashboard para tablet", "Diseñar el flujo de Planes de entrenamiento"],
    deliverables: ["UX Project Blueprint", "Diseño de alta fidelidad del dashboard", "User flow de Planes de entrenamiento", "Presentación de resultados"],
    metrics: ["Tasa de uso del dashboard", "Tasa de entrenamientos completados", "Retención a 7, 14 y 30 días", "Reducción del tiempo para encontrar información clave"],
    value: ["Una experiencia unificada para equilibrar actividad, recuperación y bienestar", "Principios de UX: claridad, consistencia, jerarquía visual, accesibilidad, revelación progresiva"],
  },
};

// ───────────────────────────────────────── Personas
const protoPersona: DocTemplate = {
  kind: "proto_persona", name: "Proto-persona", category: "Personas", icon: <UserRound size={18} />,
  description: "Supuestos sobre quiénes son tus usuarios, antes de investigar. Ideal para definir a quién reclutar.",
  purpose: "Para reclutar mejor, define los supuestos sobre quiénes son tus usuarios",
  question: "¿Quién está experimentando el problema a resolver?",
  instructions: ["Llena cada cuadrante con tantas notas como necesites", "Toma tu tiempo para reflexionar en cada una", "Recuerda: son supuestos que validarás con investigación"],
  sections: [
    { id: "photo", type: "image", title: "Foto o boceto", span: 4, round: true },
    { id: "who", type: "fields", title: "¿Quién es?", span: 8, cols: 2, fields: [{ id: "name", label: "Nombre", placeholder: "Ej.: Carlos" }, { id: "type", label: "Tipo de usuario", placeholder: "Ej.: Repartidor" }, { id: "age", label: "Edad aproximada" }, { id: "place", label: "Ubicación" }] },
    { id: "facts", type: "notes", color: "yellow", title: "Hechos", prompt: "Algunas ideas: género, edad, escolaridad, profesión, herramientas que usa, habilidades, responsabilidades. Solo datos que lo identifiquen como usuario.", span: 6 },
    { id: "problems", type: "notes", color: "orange", title: "Problemas", prompt: "¿Qué problema relacionado con tu producto tiene? Ej.: no tiene auto y necesita moverse por la ciudad.", span: 6 },
    { id: "behaviors", type: "notes", color: "blue", title: "Comportamientos", prompt: "¿Qué hace hoy? Ej.: crea documentos para medir el progreso y presentarlo a su equipo.", span: 6 },
    { id: "needs", type: "notes", color: "pink", title: "Necesidades y objetivos", prompt: "¿Qué quiere lograr? Ej.: llegar sano y salvo a casa sin tener que llamar a un taxi.", span: 6 },
  ],
  example: (lang) => ({
    who: { name: "Carlos", type: L(lang, "Repartidor de ruta", "Route delivery driver"), age: "28–40", place: L(lang, "San Pedro Sula", "San Pedro Sula") },
    facts: notes(L(lang, "Trabaja 10 horas diarias", "Works 10 hours a day"), L(lang, "Usa un teléfono Android de gama media", "Uses a mid-range Android phone"), L(lang, "Educación secundaria", "High school education")),
    problems: notes(L(lang, "Zonas sin señal donde no puede registrar entregas", "Areas without signal where he can't log deliveries"), L(lang, "Direcciones poco claras", "Unclear addresses")),
    behaviors: notes(L(lang, "Anota entregas en papel cuando falla la app", "Writes deliveries on paper when the app fails"), L(lang, "Llama al cliente antes de llegar", "Calls the customer before arriving")),
    needs: notes(L(lang, "Terminar la ruta a tiempo", "Finish the route on time"), L(lang, "Reportar incidencias rápido", "Report issues quickly")),
  }),
};

const personaCanvas: DocTemplate = {
  kind: "persona_canvas", name: "Perfil de persona (canvas)", category: "Personas", icon: <UsersRound size={18} />,
  description: "Canvas para sintetizar a una persona a partir de la investigación: objetivos, contexto de uso, canales y uso futuro.",
  purpose: "Para tener claro para quién estamos construyendo el producto",
  question: "¿Quién exactamente está experimentando el problema a resolver?",
  instructions: ["Revisa tus observaciones de las investigaciones", "Llena cada cuadrante con tantas notas como necesites", "Toma tu tiempo para reflexionar en cada una"],
  credit: "Basado en el canvas de persona de Laura Klein (usersknow.com)",
  sections: [
    { id: "who", type: "fields", title: "Nombre y tipo de usuario", span: 12, cols: 3, fields: [{ id: "name", label: "Nombre" }, { id: "type", label: "Tipo de usuario" }, { id: "quote", label: "Frase que lo describe" }] },
    { id: "goals", type: "notes", color: "yellow", title: "Objetivos e intención de compra", prompt: "Necesidades · Actualmente buscando… · Comportamientos · Requerimientos especiales", span: 4 },
    { id: "fit", type: "notes", color: "purple", title: "Compatibilidad usuario – producto", prompt: "Comportamientos, necesidades y objetivos predecibles · ¿Cómo lo ayuda el producto? · ¿Cómo es ahora mejor?", span: 4 },
    { id: "context", type: "notes", color: "blue", title: "Contexto de uso", prompt: "¿Con quién? · ¿Dónde? · ¿Cuándo? · ¿Qué tanto?", span: 4 },
    { id: "channels", type: "notes", color: "green", title: "Canales e influencers", prompt: "Mensajes · Influencers · Comunidades", span: 6 },
    { id: "future", type: "notes", color: "pink", title: "Uso futuro", prompt: "Uso continuo · Cambio en el uso · Cambio en el usuario", span: 6 },
  ],
  example: (lang) => ({
    who: { name: "Ana", type: L(lang, "Gerente de tienda", "Store manager"), quote: L(lang, "\"No tengo tiempo para reportes complicados\"", "\"I don't have time for complicated reports\"") },
    goals: notes(L(lang, "Controlar el inventario sin hojas de cálculo", "Control inventory without spreadsheets"), L(lang, "Busca algo que funcione desde el celular", "Looking for something that works on her phone")),
    fit: notes(L(lang, "Revisa ventas cada mañana", "Checks sales every morning"), L(lang, "Alertas de stock bajo le ahorran viajes", "Low-stock alerts save her trips")),
    context: notes(L(lang, "En la tienda, entre clientes", "In the store, between customers"), L(lang, "Varias veces al día", "Several times a day")),
    channels: notes(L(lang, "Grupos de WhatsApp de comerciantes", "Merchant WhatsApp groups"), L(lang, "Recomendación del proveedor", "Supplier recommendation")),
    future: notes(L(lang, "Delegar el cierre de caja a su equipo", "Delegate cash closing to her team")),
  }),
};

const personaProfile: DocTemplate = {
  kind: "persona_profile", name: "User persona (entregable)", category: "Personas", icon: <UserRound size={18} />,
  description: "Ficha final de persona para presentar: bio, personalidad, experiencia, objetivos, frustraciones y tecnologías.",
  purpose: "Para comunicar al equipo y a stakeholders quién es tu usuario",
  question: "¿Cómo es, qué busca y qué le frustra a esta persona?",
  instructions: ["Basa cada dato en lo que observaste o escuchaste", "Usa frases reales de tus entrevistas", "Mantén la ficha en una sola página"],
  sections: [
    { id: "photo", type: "image", span: 4, round: true },
    { id: "who", type: "fields", title: "Datos generales", span: 8, cols: 2, fields: [{ id: "trait", label: "Característica principal", placeholder: "Ej.: La organizadora" }, { id: "name", label: "Nombre" }, { id: "age", label: "Edad" }, { id: "status", label: "Estado civil" }, { id: "role", label: "Rol profesional" }, { id: "education", label: "Educación" }] },
    { id: "quotes", type: "list", title: "Frases que lo identifican", span: 4, placeholder: "\"Alguna frase común que lo identifique\"" },
    { id: "bio", type: "text", title: "Bio", span: 8, placeholder: "Una breve descripción: vida personal, gustos, actividades laborales y de recreación.", rows: 4 },
    { id: "personality", type: "chips", title: "Personalidad", span: 4, placeholder: "Adjetivo + Enter" },
    { id: "experience", type: "bars", title: "Nivel de experiencia", span: 4, placeholder: "Habilidad" },
    { id: "ideal", type: "chips", title: "Experiencia de usuario ideal", span: 4, placeholder: "Adjetivo + Enter" },
    { id: "goals", type: "list", title: "Objetivos", span: 4, numbered: true },
    { id: "must", type: "list", title: "Debe hacer", span: 4, numbered: true },
    { id: "mustnot", type: "list", title: "No debe permitir", span: 4, numbered: true },
    { id: "frustrations", type: "list", title: "Frustraciones", span: 4, numbered: true },
    { id: "tech", type: "text", title: "Tecnologías", span: 4, placeholder: "Preferencias y hábitos de tecnología.", rows: 3 },
    { id: "interests", type: "bars", title: "Conocimientos e intereses", span: 4, placeholder: "Conocimiento o interés" },
  ],
  example: (lang) => ({
    who: { trait: L(lang, "La organizadora", "The organizer"), name: "Ana Martínez", age: "34", status: L(lang, "Casada, 2 hijos", "Married, 2 kids"), role: L(lang, "Gerente de tienda", "Store manager"), education: L(lang, "Licenciatura en Administración", "Bachelor's in Business") },
    quotes: [L(lang, "\"Si no lo veo en un vistazo, no lo uso\"", "\"If I can't see it at a glance, I won't use it\""), L(lang, "\"Mi día es apagar incendios\"", "\"My day is putting out fires\"")],
    bio: L(lang, "Ana dirige una tienda de 8 empleados. Llega a las 7 a. m., revisa el inventario y coordina pedidos con proveedores por WhatsApp. Los fines de semana sale en familia y le gusta cocinar.", "Ana runs a store with 8 employees. She arrives at 7 a.m., checks inventory and coordinates orders with suppliers over WhatsApp. On weekends she goes out with her family and loves cooking."),
    personality: [L(lang, "Organizada", "Organized"), L(lang, "Práctica", "Practical"), L(lang, "Impaciente", "Impatient"), L(lang, "Sociable", "Sociable")],
    experience: [{ id: uid(), label: L(lang, "Tecnología", "Technology"), value: 55 }, { id: uid(), label: L(lang, "Apps móviles", "Mobile apps"), value: 80 }, { id: uid(), label: L(lang, "Hojas de cálculo", "Spreadsheets"), value: 35 }],
    ideal: [L(lang, "Rápida", "Fast"), L(lang, "Clara", "Clear"), L(lang, "Confiable", "Reliable")],
    goals: [L(lang, "Evitar quedarse sin stock", "Avoid running out of stock"), L(lang, "Cerrar caja sin errores", "Close the register without errors")],
    must: [L(lang, "Ver ventas del día en segundos", "See daily sales in seconds")],
    mustnot: [L(lang, "Perder datos si se cae la conexión", "Lose data if the connection drops")],
    frustrations: [L(lang, "Reportes que requieren muchos pasos", "Reports that take many steps"), L(lang, "Notificaciones irrelevantes", "Irrelevant notifications")],
    tech: L(lang, "Usa iPhone, WhatsApp Business y una laptop para facturar.", "Uses an iPhone, WhatsApp Business and a laptop for invoicing."),
    interests: [{ id: uid(), label: L(lang, "Finanzas", "Finance"), value: 60 }, { id: uid(), label: L(lang, "Cocina", "Cooking"), value: 85 }],
  }),
};

// ───────────────────────────────────────── Mapas y síntesis
const stage = (name: string, actions: [string, number][], value = "", barriers = "", opportunities = "") =>
  ({ id: uid(), name, actions: actions.map(([text, emotion]) => ({ id: uid(), text, emotion })), value, barriers, opportunities });
const bstage = (name: string, evidence = "", customer = "", frontstage = "", backstage = "", support = "") =>
  ({ id: uid(), name, evidence, customer, frontstage, backstage, support });

const journey: DocTemplate = {
  kind: "journey_map", name: "User Journey Map", category: "Mapas y síntesis", icon: <Map size={18} />,
  description: "Etapas, acciones, emociones (la curva se dibuja sola), valor, barreras y oportunidades.",
  purpose: "Para tener clara toda la experiencia que un usuario vive con el producto",
  question: "¿Cuáles son los puntos de contacto que un usuario experimenta?",
  instructions: ["Nombra cada una de las etapas o puntos de contacto", "Describe las actividades específicas de cada etapa", "Elige la emoción de cada acción: la línea de emociones se dibuja automáticamente", "Llena valor, barreras y oportunidades de cada etapa"],
  sections: [
    { id: "who", type: "fields", span: 12, cols: 3, fields: [{ id: "persona", label: "Persona", placeholder: "Ej.: Carlos, repartidor" }, { id: "scenario", label: "Escenario", placeholder: "Ej.: Un día de ruta de entregas" }, { id: "goal", label: "Objetivo del usuario" }] },
    { id: "journey", type: "custom", component: "journey", span: 12 },
  ],
  // Etapas y acciones vacías con la misma forma que el ejemplo (el ejemplo se ve como texto guía)
  init: (lang) => ({ journey: { stages: (journey.example!(lang).journey as { stages: { actions: unknown[] }[] }).stages.map((st) => stage("", st.actions.map(() => ["", 0] as [string, number]))) } }),
  example: (lang) => ({
    who: { persona: L(lang, "Carlos, repartidor", "Carlos, delivery driver"), scenario: L(lang, "Un día de ruta de entregas", "A day on the delivery route"), goal: L(lang, "Completar todas las entregas a tiempo", "Complete every delivery on time") },
    journey: { stages: [
      stage(L(lang, "Llegada y preparación del camión", "Arrival and truck preparation"), [[L(lang, "Llega al patio a las 6 a. m.", "Arrives at the yard at 6 a.m."), 0], [L(lang, "Espera a que carguen el camión", "Waits for the truck to be loaded"), -1], [L(lang, "Revisa la lista de entregas", "Reviews the delivery list"), -1], [L(lang, "El vehículo tiene problemas antes de salir", "The vehicle has issues before leaving"), -2]],
        L(lang, "Camión listo a tiempo, comunicación clara e inicio rápido.", "Truck ready on time, clear communication and a quick start."), L(lang, "Retrasos en la preparación, falta de notificaciones, desorden.", "Delays in preparation, missing notifications, disorder."), L(lang, "Notificaciones de preparación, checklist digital y registro de tiempos de espera.", "Preparation notifications, digital checklist and wait-time tracking.")),
      stage(L(lang, "Inicio de ruta y registro", "Route start and check-in"), [[L(lang, "Arranca el camión", "Starts the truck"), 2], [L(lang, "Verifica sus entregas", "Checks his deliveries"), 0], [L(lang, "No le queda clara la dirección", "The address isn't clear"), -1], [L(lang, "No puede reportar un problema", "Can't report a problem"), -2]],
        L(lang, "Proceso sencillo para iniciar ruta y confirmación de registro.", "Simple route start and check-in confirmation."), L(lang, "Proceso manual o confuso; sin guía de ruta óptima.", "Manual or confusing process; no optimal route guidance."), L(lang, "Automatizar el registro, navegación asistida y geolocalización.", "Automated check-in, assisted navigation and geolocation.")),
      stage(L(lang, "Ronda de entregas", "Delivery round"), [[L(lang, "Se dirige a cada parada", "Drives to each stop"), 0], [L(lang, "Entrega paquetes", "Delivers packages"), 1], [L(lang, "Pide firma y foto", "Asks for signature and photo"), 0], [L(lang, "Se salta ciertas entregas", "Skips some deliveries"), -2]],
        L(lang, "Ruta optimizada y confirmación con firma, foto y GPS.", "Optimized route and confirmation with signature, photo and GPS."), L(lang, "Problemas de conectividad y dificultad para reportar incidencias.", "Connectivity problems and difficulty reporting issues."), L(lang, "Botón de incidencias, chat con despacho y modo sin conexión.", "Issue button, chat with dispatch and offline mode.")),
      stage(L(lang, "Pausa de comida y fin de ruta", "Lunch break and end of route"), [[L(lang, "Marca el inicio de su pausa", "Logs the start of his break"), 1], [L(lang, "Come", "Eats"), 2], [L(lang, "Termina entregas y regresa al almacén", "Finishes deliveries and returns to the warehouse"), 2]],
        L(lang, "Seguimiento del tiempo de comida y cierre fácil.", "Break-time tracking and easy closing."), L(lang, "Olvida marcar el descanso o el cierre.", "Forgets to log the break or the closing."), L(lang, "Temporizador de pausa y resumen de entregas completadas.", "Break timer and a summary of completed deliveries.")),
    ] },
  }),
};

const affinity: DocTemplate = {
  kind: "affinity", name: "Diagrama de afinidad", category: "Mapas y síntesis", icon: <LayoutGrid size={18} />,
  description: "Agrupa observaciones, juicios y valores de cada participante en temas para encontrar patrones.",
  purpose: "Para encontrar patrones en todo lo que observaste y escuchaste",
  question: "¿Qué temas se repiten entre los participantes?",
  instructions: ["Agrega a tus participantes (cada uno tiene un color)", "Escribe una nota por idea: observación, juicio o valor", "Crea grupos y arrastra las notas hasta que aparezcan temas", "Nombra cada grupo con el insight que representa"],
  sections: [{ id: "board", type: "custom", component: "affinity", span: 12 }],
  init: () => ({ board: { participants: [0, 1, 2].map((i) => ({ id: uid(), name: "", color: P_COLORS[i] })), notes: [], groups: [{ id: uid(), name: "" }, { id: uid(), name: "" }] } }),
  example: (lang) => {
    const ps = ["Diana", "Josette", "Piero"].map((name, i) => ({ id: uid(), name, color: P_COLORS[i] }));
    const g1 = { id: uid(), name: L(lang, "La configuración inicial confunde", "Initial setup is confusing") }, g2 = { id: uid(), name: L(lang, "Necesitan confirmación de que todo salió bien", "They need confirmation that everything worked") };
    const n = (text: string, type: "obs" | "judgment" | "value", p: number, g: string | null) => ({ id: uid(), text, type, participantId: ps[p].id, groupId: g });
    return { board: { participants: ps, groups: [g1, g2], notes: [
      n(L(lang, "No encontró dónde configurar la numeración", "Couldn't find where to set up numbering"), "obs", 0, g1.id),
      n(L(lang, "Usó otro término para 'certificado'", "Used a different term for 'certificate'"), "obs", 2, g1.id),
      n(L(lang, "\"Pensé que ya lo había guardado\"", "\"I thought I had already saved it\""), "judgment", 1, g2.id),
      n(L(lang, "Valora ver el estado de la factura enviada", "Values seeing the status of the sent invoice"), "value", 0, g2.id),
      n(L(lang, "Prefiere la opción manual para tener control", "Prefers the manual option to stay in control"), "value", 1, null),
    ] } };
  },
};

const empathyMap: DocTemplate = {
  kind: "empathy_map", name: "Empathy Map", category: "Mapas y síntesis", icon: <Heart size={18} />,
  description: "Dice, Piensa, Hace, Siente + dolores y ganancias del usuario.",
  purpose: "Para alinear al equipo sobre cómo piensa, siente y actúa un segmento de usuarios",
  question: "¿Qué dice, piensa, hace y siente este usuario frente al problema?",
  instructions: ["Define a qué usuario o segmento te refieres", "Llena cada cuadrante con frases cortas basadas en evidencia, no en suposiciones", "Usa dolores y ganancias para encontrar oportunidades de diseño"],
  credit: "Basado en el Empathy Map de Dave Gray (Gamestorming / XPLANE)",
  sections: [
    { id: "who", type: "fields", title: "Usuario o segmento", span: 12, cols: 3, fields: [{ id: "name", label: "Nombre o segmento" }, { id: "scenario", label: "Escenario" }, { id: "goal", label: "Objetivo" }] },
    { id: "says", type: "notes", color: "yellow", title: "Dice", prompt: "Frases textuales que dijo o diría en voz alta.", span: 4 },
    { id: "thinks", type: "notes", color: "purple", title: "Piensa", prompt: "Qué piensa pero no necesariamente dice.", span: 4 },
    { id: "does", type: "notes", color: "blue", title: "Hace", prompt: "Acciones y comportamientos observados.", span: 4 },
    { id: "feels", type: "notes", color: "pink", title: "Siente", prompt: "Emociones: miedos, ansiedades, ilusiones.", span: 4 },
    { id: "pains", type: "notes", color: "orange", title: "Dolores", prompt: "Frustraciones, obstáculos, riesgos que enfrenta.", span: 4 },
    { id: "gains", type: "notes", color: "green", title: "Ganancias", prompt: "Lo que espera obtener; cómo mide el éxito.", span: 4 },
  ],
  example: (lang) => ({
    who: { name: L(lang, "Ana, gerente de tienda", "Ana, store manager"), scenario: L(lang, "Cierre de caja al final del día", "Closing the register at the end of the day"), goal: L(lang, "Cuadrar las ventas sin errores", "Reconcile sales without errors") },
    says: notes(L(lang, "\"No tengo tiempo para reportes complicados\"", "\"I don't have time for complicated reports\""), L(lang, "\"¿Por qué no cuadra esto?\"", "\"Why doesn't this add up?\"")),
    thinks: notes(L(lang, "Cree que cometerá un error y tendrá que explicarlo", "She worries she'll make a mistake and have to explain it")),
    does: notes(L(lang, "Revisa el total tres veces antes de cerrar", "Checks the total three times before closing"), L(lang, "Pide ayuda a un compañero por WhatsApp", "Asks a coworker for help over WhatsApp")),
    feels: notes(L(lang, "Ansiosa por terminar antes de irse", "Anxious to finish before leaving"), L(lang, "Aliviada cuando el total cuadra", "Relieved when the total matches")),
    pains: notes(L(lang, "Los reportes tardan en cargar al final del día", "Reports are slow to load at the end of the day"), L(lang, "No sabe por qué un número no cuadra", "Doesn't know why a number is off")),
    gains: notes(L(lang, "Cerrar en menos de 10 minutos", "Closing in under 10 minutes"), L(lang, "Confianza en que el reporte es correcto", "Confidence that the report is correct")),
  }),
};

const stakeholderMap: DocTemplate = {
  kind: "stakeholder_map", name: "Stakeholder Map", category: "Mapas y síntesis", icon: <Network size={18} />,
  description: "Actores, influencia e interés alrededor del producto, en cuadrantes para decidir cómo relacionarte con cada quién.",
  purpose: "Para identificar a quién involucrar, informar o monitorear al iniciar un proyecto",
  question: "¿Quién tiene poder de decisión o interés en este proyecto, y cómo deberíamos relacionarnos con cada quién?",
  instructions: ["Haz una lista de las personas o áreas involucradas", "Ubica a cada una según su poder de decisión y su interés en el proyecto", "Define cómo te vas a relacionar con cada cuadrante"],
  credit: "Basado en la matriz poder / interés de Mendelow",
  sections: [
    { id: "context", type: "fields", span: 12, cols: 2, fields: [{ id: "project", label: "Proyecto" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "manage", type: "notes", color: "purple", title: "Alto poder · Alto interés — Gestionar de cerca", prompt: "Involúcralos activamente; son clave para el éxito del proyecto.", span: 6 },
    { id: "satisfy", type: "notes", color: "blue", title: "Alto poder · Bajo interés — Mantener satisfechos", prompt: "Mantenlos informados de lo importante, sin saturarlos.", span: 6 },
    { id: "inform", type: "notes", color: "green", title: "Bajo poder · Alto interés — Mantener informados", prompt: "Comunícales avances; pueden influir en la opinión de otros.", span: 6 },
    { id: "monitor", type: "notes", color: "yellow", title: "Bajo poder · Bajo interés — Monitorear", prompt: "Esfuerzo mínimo de seguimiento.", span: 6 },
  ],
  // Power upward, interest to the right, as the map is usually drawn: high power and low interest sits top-left.
  matrix: { y: "Poder", x: "Interés", cells: [
    { id: "satisfy", label: "Mantener satisfechos" },
    { id: "manage", label: "Gestionar de cerca" },
    { id: "monitor", label: "Monitorear" },
    { id: "inform", label: "Mantener informados" },
  ] },
  example: (lang) => ({
    context: { project: L(lang, "Rediseño del checkout", "Checkout redesign"), date: "" },
    manage: notes(L(lang, "Dirección de Producto", "Head of Product"), L(lang, "Gerencia de Operaciones", "Operations management")),
    satisfy: notes(L(lang, "Legal y cumplimiento", "Legal and compliance")),
    inform: notes(L(lang, "Equipo de soporte al cliente", "Customer support team"), L(lang, "Vendedores en tienda", "In-store sales staff")),
    monitor: notes(L(lang, "Proveedores externos de pago", "External payment providers")),
  }),
};

const scamper: DocTemplate = {
  kind: "scamper", name: "SCAMPER", category: "Mapas y síntesis", icon: <Lightbulb size={18} />,
  description: "Siete preguntas (Sustituir, Combinar, Adaptar, Modificar, Propósito, Eliminar, Reorganizar) para generar ideas sobre un producto, servicio o problema.",
  purpose: "Para generar ideas de mejora a partir de algo que ya existe, mirándolo desde siete ángulos",
  question: "¿Cómo podríamos mejorar lo que ya tenemos si lo cambiamos de siete maneras distintas?",
  instructions: ["Escribe el producto, servicio o problema que quieres mejorar", "Responde cada letra con al menos tres propuestas; no las juzgues todavía", "Al final, elige las ideas que vale la pena llevar adelante"],
  credit: "Basado en SCAMPER de Bob Eberle, a partir de las preguntas de Alex Osborn",
  sections: [
    { id: "context", type: "fields", span: 12, cols: 2, fields: [{ id: "subject", label: "Producto, servicio o problema" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "substitute", type: "list", letter: "S", title: "Sustituir", prompt: "¿Qué podrías sustituir para mejorarlo?", placeholder: "Escribe tres propuestas:" },
    { id: "combine", type: "list", letter: "C", title: "Combinar", prompt: "¿Qué podrías combinar para crear algo mejor?", placeholder: "Escribe tres propuestas:" },
    { id: "adapt", type: "list", letter: "A", title: "Adaptar", prompt: "¿Qué podrías adaptar y usar de manera diferente?", placeholder: "Escribe tres propuestas:" },
    { id: "modify", type: "list", letter: "M", title: "Modificar", prompt: "¿Qué ocurriría si lo cambias drásticamente?", placeholder: "Escribe tres propuestas:" },
    { id: "put_to_use", type: "list", letter: "P", title: "Propósito", prompt: "¿Para qué otra cosa podría servir?", placeholder: "Escribe tres propuestas:" },
    { id: "eliminate", type: "list", letter: "E", title: "Eliminar o reducir", prompt: "¿Qué se puede quitar que realmente mejore las cosas?", placeholder: "Escribe tres propuestas:" },
    { id: "rearrange", type: "list", letter: "R", title: "Reorganizar", prompt: "¿Cómo puedes cambiar el orden o la disposición de las partes para añadir valor?", placeholder: "Escribe tres propuestas:" },
    { id: "chosen", type: "list", title: "Ideas elegidas", prompt: "Las propuestas que vas a llevar adelante y por qué.", span: 12 },
  ],
  example: (lang) => ({
    context: { subject: L(lang, "App de pedidos para restaurantes", "Restaurant ordering app"), date: "" },
    substitute: [L(lang, "Escribir la dirección → detectar la ubicación", "Typing the address → detecting the location"), L(lang, "Registro con correo → entrar como invitado", "Email sign-up → guest checkout"), L(lang, "Fotos genéricas → fotos reales del platillo", "Stock photos → real photos of the dish")],
    combine: [L(lang, "Pedido y reservación en un solo flujo", "Order and booking in one flow"), L(lang, "Propina y calificación en la misma pantalla", "Tip and rating on the same screen"), L(lang, "Carrito compartido con amigos", "A cart shared with friends")],
    adapt: [L(lang, "El seguimiento en vivo de las apps de transporte", "Live tracking from ride-hailing apps"), L(lang, "Listas de \"lo de siempre\" como en el súper", "\"The usual\" lists, as at the supermarket"), L(lang, "Recomendaciones como en las apps de música", "Recommendations as in music apps")],
    modify: [L(lang, "Un menú de una sola pantalla", "A one-screen menu"), L(lang, "Pedir solo por voz", "Ordering by voice only"), L(lang, "Entregas cada 15 minutos a una hora fija", "Deliveries at fixed 15-minute slots")],
    put_to_use: [L(lang, "Encargar comida para eventos de la oficina", "Catering for office events"), L(lang, "Vender los ingredientes del platillo", "Selling the dish's ingredients"), L(lang, "Avisar al restaurante de alergias antes de llegar", "Telling the restaurant about allergies before arriving")],
    eliminate: [L(lang, "El paso de confirmar el pedido dos veces", "Confirming the order twice"), L(lang, "Los campos opcionales del registro", "The optional sign-up fields"), L(lang, "Las notificaciones de promociones", "Promotional notifications")],
    rearrange: [L(lang, "Pagar al final, cuando llega la comida", "Paying at the end, when the food arrives"), L(lang, "Mostrar primero los platillos que ya pidió", "Showing past orders first"), L(lang, "Elegir la hora antes que el restaurante", "Picking the time before the restaurant")],
    chosen: [L(lang, "Entrar como invitado: quita la mayor barrera del primer pedido.", "Guest checkout: removes the biggest barrier to a first order.")],
  }),
};

const crazyEights: DocTemplate = {
  kind: "crazy_eights", name: "Crazy 8s", category: "Mapas y síntesis", icon: <PenTool size={18} />,
  description: "Ocho bocetos en ocho minutos, uno por minuto, en una hoja doblada en ocho partes.",
  purpose: "Para sacar muchas ideas distintas en poco tiempo y dejar atrás la primera que se te ocurre",
  question: "¿De cuántas maneras distintas podríamos resolver este reto?",
  instructions: ["Escribe el reto como una pregunta: ¿Cómo podríamos…?", "Inicia el temporizador: tienes un minuto por boceto; dibuja aquí o en papel y sube la foto", "Bocetos rápidos y feos están bien: lo que importa es la cantidad, no la calidad", "Ponle a cada boceto la idea en pocas palabras y, al final, elige las que vale la pena llevar adelante"],
  credit: "Método Crazy 8's del Design Sprint de Google Ventures",
  sections: [
    { id: "context", type: "fields", span: 12, cols: 3, fields: [{ id: "challenge", label: "Reto" }, { id: "author", label: "Quién dibuja" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "sketch_1", type: "sketch", title: "Boceto 1" },
    { id: "sketch_2", type: "sketch", title: "Boceto 2" },
    { id: "sketch_3", type: "sketch", title: "Boceto 3" },
    { id: "sketch_4", type: "sketch", title: "Boceto 4" },
    { id: "sketch_5", type: "sketch", title: "Boceto 5" },
    { id: "sketch_6", type: "sketch", title: "Boceto 6" },
    { id: "sketch_7", type: "sketch", title: "Boceto 7" },
    { id: "sketch_8", type: "sketch", title: "Boceto 8" },
    { id: "chosen", type: "list", title: "Ideas elegidas", prompt: "Las propuestas que vas a llevar adelante y por qué.", span: 12 },
  ],
  example: (lang) => ({
    context: { challenge: L(lang, "¿Cómo podríamos hacer que el primer pedido tome menos de un minuto?", "How might we make the first order take less than a minute?"), author: L(lang, "Ana", "Ana"), date: "" },
    chosen: [L(lang, "Boceto 3, pedir de nuevo con un toque: el que más votos tuvo.", "Sketch 3, reorder in one tap: the one with the most votes.")],
  }),
};

const cognitiveMap: DocTemplate = {
  kind: "cognitive_map", name: "Cognitive Mapping", category: "Mapas y síntesis", icon: <Brain size={18} />,
  description: "Mapa de conceptos y relaciones que muestra cómo el usuario entiende un sistema.",
  purpose: "Para explorar modelos mentales complejos y encontrar vacíos o confusiones en cómo las personas entienden el sistema",
  question: "¿Qué conceptos usa el usuario y cómo cree que se relacionan entre sí?",
  instructions: ["Anota los conceptos clave que el usuario mencionó o usó", "Describe cómo el usuario cree que se relacionan esos conceptos entre sí", "Compara el mapa con el modelo real del sistema para encontrar diferencias"],
  sections: [
    { id: "who", type: "fields", span: 12, cols: 2, fields: [{ id: "participant", label: "Participante o segmento" }, { id: "system", label: "Sistema o tema explorado" }] },
    { id: "concepts", type: "chips", title: "Conceptos", prompt: "Las ideas o elementos que el usuario menciona.", span: 12 },
    { id: "relations", type: "entries", title: "Relaciones entre conceptos", prompt: "Describe cómo un concepto se conecta con otro y por qué.", span: 12, nameLabel: "Ej.: Concepto A → Concepto B", bodyLabel: "¿Cómo se relacionan? (causa, pertenece a, lleva a, se confunde con…)", addLabel: "Agregar relación" },
    { id: "gaps", type: "list", title: "Vacíos o confusiones encontradas", prompt: "Diferencias entre el modelo mental del usuario y el modelo real del sistema.", span: 12 },
  ],
  example: (lang) => ({
    who: { participant: L(lang, "Usuario nuevo, primera semana", "New user, first week"), system: L(lang, "Sistema de permisos de la app", "The app's permission system") },
    concepts: [L(lang, "Cuenta", "Account"), L(lang, "Equipo", "Team"), L(lang, "Rol", "Role"), L(lang, "Proyecto", "Project"), L(lang, "Permiso", "Permission")],
    relations: entries(
      [L(lang, "Cuenta → Equipo", "Account → Team"), L(lang, "Cree que su cuenta pertenece a un solo equipo; no sabe que puede estar en varios.", "Believes their account belongs to a single team; doesn't know they can be in several.")],
      [L(lang, "Rol → Permiso", "Role → Permission"), L(lang, "Entiende que el rol define qué puede hacer, pero no distingue entre roles de equipo y de proyecto.", "Understands the role defines what they can do, but doesn't distinguish team roles from project roles.")],
    ),
    gaps: [L(lang, "El sistema real separa permisos por proyecto; el usuario asume que son globales por cuenta.", "The real system separates permissions per project; the user assumes they're global to the account.")],
  }),
};

const userFlow: DocTemplate = {
  kind: "user_flow", name: "User / Task Flow", category: "Mapas y síntesis", icon: <Route size={18} />,
  description: "Diagrama de pasos, decisiones y salidas de una tarea.",
  purpose: "Para documentar cómo es (o debería ser) el flujo de una tarea, paso a paso",
  question: "¿Qué pasos sigue el usuario, dónde decide algo y cómo puede salir del flujo?",
  instructions: ["Escribe los pasos en el orden en que ocurren", "Anota los puntos de decisión y qué pasa en cada camino posible", "Anota las salidas: dónde puede terminar o abandonar el flujo"],
  sections: [
    { id: "who", type: "fields", span: 12, cols: 2, fields: [{ id: "task", label: "Tarea o flujo" }, { id: "entry", label: "Punto de entrada" }] },
    { id: "steps", type: "list", title: "Pasos del flujo", numbered: true, span: 12 },
    { id: "decisions", type: "list", title: "Puntos de decisión", prompt: "¿Dónde elige el usuario entre caminos distintos? ¿Qué pasa en cada caso?", span: 6 },
    { id: "exits", type: "list", title: "Salidas", prompt: "¿Dónde puede terminar, abandonar o salir del flujo?", span: 6 },
  ],
  example: (lang) => ({
    who: { task: L(lang, "Recuperar contraseña", "Reset password"), entry: L(lang, "Botón \"¿Olvidaste tu contraseña?\" en el login", "\"Forgot password?\" button on the login screen") },
    steps: [
      L(lang, "El usuario da clic en \"¿Olvidaste tu contraseña?\"", "User clicks \"Forgot your password?\""),
      L(lang, "Escribe su correo y envía el formulario", "Enters their email and submits the form"),
      L(lang, "Revisa su correo y da clic en el enlace recibido", "Checks their email and clicks the link received"),
      L(lang, "Escribe una nueva contraseña y la confirma", "Enters a new password and confirms it"),
      L(lang, "Inicia sesión con la nueva contraseña", "Logs in with the new password"),
    ],
    decisions: [L(lang, "¿El correo existe en el sistema? Si no, se muestra el mismo mensaje por seguridad.", "Does the email exist in the system? If not, the same message is shown for security."), L(lang, "¿El enlace ya venció (1 hora)? Si sí, se pide solicitar uno nuevo.", "Has the link expired (1 hour)? If so, the user is asked to request a new one.")],
    exits: [L(lang, "El usuario cierra la pestaña sin revisar su correo.", "The user closes the tab without checking their email."), L(lang, "Contraseña restablecida con éxito.", "Password successfully reset.")],
  }),
};

const serviceBlueprint: DocTemplate = {
  kind: "service_blueprint", name: "Service Blueprint", category: "Mapas y síntesis", icon: <Workflow size={18} />,
  description: "Frontstage, backstage, procesos de soporte y evidencia física del servicio, etapa por etapa.",
  purpose: "Para entender y rediseñar servicios con muchas partes, visibles e invisibles para el usuario",
  question: "¿Qué hace el cliente, qué ve, y qué pasa detrás de cámaras en cada etapa del servicio?",
  instructions: ["Describe al cliente y el escenario que vas a mapear", "Nombra cada etapa del servicio en orden", "Llena la evidencia física y las acciones del cliente", "Documenta lo que hace el personal o sistema visible (frontstage) y el invisible (backstage)", "Anota los procesos de soporte que hacen posible cada etapa", "Conecta los pasos que dependen uno de otro y deja vacíos los que no aplican", "Anota las áreas de oportunidad que encuentres"],
  sections: [
    { id: "who", type: "fields", span: 12, cols: 3, fields: [{ id: "service", label: "Servicio" }, { id: "scenario", label: "Escenario" }, { id: "goal", label: "Objetivo del cliente" }] },
    { id: "photo", type: "image", title: "Cliente", span: 4, round: true },
    { id: "persona", type: "text", title: "Customer persona", prompt: "¿Quién es el cliente? Su contexto, lo que espera del servicio y lo que le preocupa.", span: 8, rows: 5 },
    { id: "blueprint", type: "custom", component: "blueprint", span: 12 },
    { id: "opportunities", type: "notes", color: "blue", title: "Áreas de oportunidad", prompt: "Puntos de dolor, esperas, pasos duplicados o fallas entre carriles que vale la pena mejorar.", span: 12 },
  ],
  init: () => ({ blueprint: { stages: [0, 1, 2].map(() => bstage("")) } }),
  example: (lang) => ({
    who: { service: L(lang, "Devolución en tienda", "In-store return"), scenario: L(lang, "Cliente quiere devolver un producto defectuoso", "Customer wants to return a defective product"), goal: L(lang, "Recuperar su dinero sin fricción", "Get their money back with no friction") },
    persona: L(lang, "Ana, 34 años. Compró una licuadora en línea que llegó defectuosa. Trabaja de 9 a 6, prefiere resolverlo en una sola visita y le preocupa no tener el recibo impreso.", "Ana, 34. Bought a blender online that arrived defective. Works 9 to 6, wants to sort it out in a single visit and worries she has no printed receipt."),
    opportunities: notes(L(lang, "Aceptar el recibo digital en el mostrador", "Accept the digital receipt at the counter"), L(lang, "Evitar la espera del supervisor en montos bajos", "Skip the supervisor wait on small amounts"), L(lang, "Avisar al cliente cuando el reembolso se acredite", "Tell the customer when the refund lands")),
    blueprint: { stages: [
      bstage(L(lang, "Llegada a tienda", "Arrival at the store"),
        L(lang, "Letrero de \"Devoluciones\" en la entrada", "\"Returns\" sign at the entrance"),
        L(lang, "Busca el mostrador de devoluciones con el producto y el recibo", "Looks for the returns counter with the product and receipt"),
        L(lang, "Un empleado lo saluda y lo dirige al mostrador correcto", "An employee greets them and points them to the right counter"),
        "—",
        L(lang, "Señalización actualizada por el equipo de tienda", "Signage kept up to date by the store team")),
      bstage(L(lang, "Revisión del producto", "Product review"),
        L(lang, "Formulario de devolución en el mostrador", "Return form at the counter"),
        L(lang, "Explica el defecto y entrega el producto", "Explains the defect and hands over the product"),
        L(lang, "El cajero revisa el producto y el recibo, y llena el formulario", "The cashier checks the product and receipt, and fills out the form"),
        L(lang, "Un supervisor valida devoluciones mayores a cierto monto", "A supervisor validates returns above a certain amount"),
        L(lang, "Política de devoluciones y límites de autorización por rol", "Return policy and authorization limits by role")),
      bstage(L(lang, "Reembolso", "Refund"),
        L(lang, "Recibo de reembolso impreso", "Printed refund receipt"),
        L(lang, "Confirma el método de reembolso", "Confirms the refund method"),
        L(lang, "El cajero procesa el reembolso en el sistema de punto de venta", "The cashier processes the refund in the point-of-sale system"),
        L(lang, "El sistema de pagos acredita el reembolso en 3–5 días", "The payments system credits the refund in 3–5 days"),
        L(lang, "Conciliación diaria de devoluciones con finanzas", "Daily reconciliation of returns with finance")),
    ] },
  }),
};

const jtbd: DocTemplate = {
  kind: "jtbd", name: "Jobs To Be Done", category: "Mapas y síntesis", icon: <Briefcase size={18} />,
  description: "Job statements, contexto de la \"contratación\" y las cuatro fuerzas del progreso.",
  purpose: "Para entender por qué alguien \"contrata\" tu producto en lugar de otra alternativa",
  question: "¿Qué progreso quiere lograr esta persona, y qué fuerzas la empujan o la frenan?",
  instructions: ["Escribe el job statement a partir de entrevistas reales", "Llena las cuatro fuerzas con evidencia, no suposiciones", "Anota qué \"contrataba\" antes de tu producto y qué dispara el cambio"],
  credit: "Basado en la teoría Jobs To Be Done de Clayton Christensen y el marco de las Cuatro Fuerzas de Bob Moesta",
  sections: [
    { id: "who", type: "fields", span: 12, cols: 2, fields: [{ id: "product", label: "Producto o servicio" }, { id: "segment", label: "Segmento de usuario" }] },
    { id: "statement", type: "text", title: "Job Statement", prompt: "Cuando [situación], quiero [motivación], para poder [resultado esperado].", span: 12, rows: 3 },
    { id: "push", type: "notes", color: "orange", title: "Empuje de la situación (Push)", prompt: "¿Qué de su situación actual la empuja a buscar algo nuevo?", span: 6 },
    { id: "pull", type: "notes", color: "green", title: "Atracción de lo nuevo (Pull)", prompt: "¿Qué le atrae de la nueva solución?", span: 6 },
    { id: "anxiety", type: "notes", color: "pink", title: "Ansiedad de lo nuevo (Anxiety)", prompt: "¿Qué le preocupa o la detiene de cambiar?", span: 6 },
    { id: "habit", type: "notes", color: "blue", title: "Hábito de lo actual (Habit)", prompt: "¿Qué la hace quedarse con lo que ya usa?", span: 6 },
    { id: "triggers", type: "list", title: "Señales de que está por \"contratar\" algo nuevo", span: 6 },
    { id: "competing", type: "list", title: "Qué \"contrata\" hoy en su lugar", prompt: "Otros productos, soluciones caseras, o no hacer nada.", span: 6 },
  ],
  example: (lang) => ({
    who: { product: L(lang, "App de contabilidad para pequeños negocios", "Accounting app for small businesses"), segment: L(lang, "Dueños de tienda que llevan sus cuentas en papel", "Shop owners who keep their books on paper") },
    statement: L(lang,
      "Cuando mi negocio crece y ya no puedo llevar las cuentas en un cuaderno, quiero ver mis ventas y gastos de un vistazo, para poder tomar decisiones sin esperar al contador.",
      "When my business grows and I can no longer keep the books in a notebook, I want to see my sales and expenses at a glance, so I can make decisions without waiting for the accountant."),
    push: notes(L(lang, "Perdió horas buscando un gasto en el cuaderno", "Lost hours looking for an expense in the notebook"), L(lang, "El contador tarda días en responder", "The accountant takes days to respond")),
    pull: notes(L(lang, "Ver todo en el celular, sin instalar nada en la computadora", "Seeing everything on the phone, without installing anything on the computer")),
    anxiety: notes(L(lang, "Miedo a perder sus datos si cambia de app", "Afraid of losing data if she switches apps"), L(lang, "No confía en dejar de imprimir todo", "Doesn't trust giving up printing everything")),
    habit: notes(L(lang, "Ya sabe exactamente cómo usar su cuaderno", "Already knows exactly how to use her notebook")),
    triggers: [L(lang, "Contrata a su primer empleado", "Hires their first employee"), L(lang, "Un gasto importante se le pasó por alto", "An important expense slipped through unnoticed")],
    competing: [L(lang, "Cuaderno y calculadora", "Notebook and calculator"), L(lang, "Hoja de cálculo armada por su sobrino", "A spreadsheet built by their nephew"), L(lang, "Contador externo una vez al mes", "An outside accountant once a month")],
  }),
};

// ───────────────────────────────────────── Campo y entrevistas
const interviews: DocTemplate = {
  kind: "interview_guide", name: "Guía y notas de entrevistas", category: "Campo y entrevistas", icon: <MessagesSquare size={18} />,
  description: "Lista de temas, preguntas abiertas y un espacio para vaciar las notas de cada entrevistado.",
  purpose: "Para entender a tus usuarios, sentir empatía y aprender de sus necesidades",
  question: "¿Cómo están experimentando el problema y cómo se presentan esas necesidades?",
  instructions: [
    "Asigna roles: una persona modera y el resto toma notas",
    "Si es posible, ve al lugar donde la necesidad se presenta",
    "Empieza con una conversación casual para que la persona se relaje",
    "No sigas un cuestionario: usa una lista de temas y deja fluir la conversación",
    "Nunca impongas tus ideas; estás ahí para escuchar",
    "Indaga siempre: ¿por qué?, ¿por qué?, ¿por qué?",
    "Regla de oro: haz preguntas abiertas (evita las de sí o no)",
    "Pregunta cómo resuelven hoy el problema y qué atajos usan",
    "Toma notas de lo que dice y hace; idealmente graba la sesión con permiso",
  ],
  sections: [
    { id: "topic", type: "fields", title: "Lista de temas", span: 12, cols: 1, fields: [{ id: "main", label: "Tema principal a explorar", placeholder: "Ej.: Percepción y utilidad del sistema de comentarios" }] },
    { id: "subtopics", type: "notes", color: "purple", title: "Sub-temas", prompt: "Divide el tema principal en 3 a 5 sub-temas.", span: 6 },
    { id: "questions", type: "list", title: "Preguntas abiertas de apoyo", prompt: "No es un guion: son disparadores para la conversación.", span: 6 },
    { id: "notes", type: "entries", title: "Notas de las entrevistas", prompt: "Vacía aquí todas las notas de cada entrevista: frases textuales, comportamientos, atajos.", span: 12, nameLabel: "Nombre del entrevistado", bodyLabel: "Escribe tus notas aquí…", addLabel: "Agregar entrevistado" },
  ],
  example: (lang) => ({
    topic: { main: L(lang, "Percepción y utilidad del sistema de comentarios para los estudiantes", "Perception and usefulness of the feedback system for students") },
    subtopics: notes(L(lang, "Cómo reciben comentarios hoy", "How they receive feedback today"), L(lang, "Qué hacen con los comentarios", "What they do with feedback"), L(lang, "Momentos de frustración", "Moments of frustration")),
    questions: [L(lang, "Cuéntame de la última vez que recibiste un comentario sobre una tarea", "Tell me about the last time you got feedback on an assignment"), L(lang, "¿Qué hiciste después?", "What did you do next?"), L(lang, "¿Qué es lo más difícil?", "What is the hardest part?"), L(lang, "¿Por qué es importante para ti?", "Why is that important to you?"), L(lang, "Si tuvieras una varita mágica, ¿qué cambiarías?", "If you had a magic wand, what would you change?")],
    notes: entries([L(lang, "María, 21 años", "María, 21"), L(lang, "Revisa los comentarios solo si la nota es baja. \"Si saco buena nota, ni los abro\".", "Only reads feedback when the grade is low. \"If I get a good grade I don't even open them.\"")]),
  }),
};

const AEIOU = (lang: Lang): RowGroup[] => [
  { id: uid(), letter: "A", title: L(lang, "Actividades", "Activities"), rows: rows(lang === "en"
    ? ["How do people move around?", "What routes do they take?", "How is time managed?", "Is there dialogue or silence?", "What activities happen?", "Passive or participatory?", "Individual or collective?", "Guided or autonomous?", "Static or dynamic?"]
    : ["¿Cómo son los desplazamientos?", "¿Qué recorridos se hacen?", "¿Cómo se manejan los tiempos?", "¿Hay diálogos o silencio?", "¿Qué tipo de actividades se hacen?", "¿Son pasivas o participativas?", "¿Son individuales o colectivas?", "¿Son guiadas o autónomas?", "¿Son estáticas o dinámicas?"]) },
  { id: uid(), letter: "E", title: L(lang, "Entornos", "Environments"), rows: rows(lang === "en"
    ? ["What kinds of spaces are there?", "How is the lighting?", "Colors, textures, smells?", "Materials and shapes?", "Noise and sounds?", "Cleanliness and safety?", "What messages or instructions are in the space?"]
    : ["¿Qué tipos de espacios hay?", "¿Cómo es la iluminación?", "¿Qué colores, texturas y olores hay?", "¿Qué materiales y formas se observan?", "¿Cómo es el ruido o sonidos del espacio?", "¿Cómo es la higiene y la seguridad?", "¿Qué mensajes o instrucciones hay en el espacio?"]) },
  { id: uid(), letter: "I", title: L(lang, "Interacciones", "Interactions"), rows: rows(lang === "en"
    ? ["With the context: obstacles, objects, gathering points", "With other people: personal, forced or voluntary", "Verbal or physical?", "Competitive or operational?", "Individual or collective?"]
    : ["Con el contexto: obstáculos, objetos, puntos de aglutinamiento", "Con otras personas: personal, forzada o voluntaria", "¿Verbal o física?", "¿Competitiva u operativa?", "¿Individual o colectiva?"]) },
  { id: uid(), letter: "O", title: L(lang, "Objetos", "Objects"), rows: rows(lang === "en"
    ? ["What things are in the place?", "How do they work?", "Where are they located?", "Which are main and which are secondary?", "How many are there and what colors?", "Is anything missing or extra?"]
    : ["¿Qué cosas están en el lugar?", "¿Cómo funcionan?", "¿Cómo están ubicadas?", "¿Cuáles son protagónicas y cuáles secundarias?", "¿Cuántas hay y de qué colores?", "¿Sobra o falta algo?"]) },
  { id: uid(), letter: "U", title: L(lang, "Usuarios", "Users"), rows: rows(lang === "en"
    ? ["Who are they? How old are they?", "How do they dress and talk?", "What do they do and why are they there?", "Who do they come with?", "What do they need or look for?", "Are they comfortable? What do they feel?"]
    : ["¿Quiénes son? ¿Qué edad tienen?", "¿Cómo se visten y cómo hablan?", "¿Qué hacen y por qué están ahí?", "¿Con quiénes acuden al lugar?", "¿Qué necesitan o buscan?", "¿Están cómodas? ¿Qué sienten?"]) },
];

const aeiou: DocTemplate = {
  kind: "aeiou", name: "Observación AEIOU", category: "Campo y entrevistas", icon: <Eye size={18} />,
  description: "Formato de observación de campo: Actividades, Entornos, Interacciones, Objetos y Usuarios.",
  purpose: "Para observar el entorno y entender el contexto en el que el usuario se desenvuelve",
  question: "¿Cómo es el contexto del usuario donde experimenta el problema a resolver?",
  instructions: ["Usa el formato para vaciar tus anotaciones mientras haces la inmersión", "Deja registro de cualquier observación, por pequeña que sea", "Agrega fotos o bocetos cuando sea necesario"],
  sections: [
    { id: "meta", type: "fields", title: "Sesión de observación", span: 12, cols: 3, fields: [{ id: "place", label: "Lugar" }, { id: "date", label: "Fecha y hora" }, { id: "observer", label: "Observador(a)" }] },
    { id: "aeiou", type: "rowgroups", span: 12 },
    { id: "photos", type: "gallery", title: "Fotos y bocetos", span: 12 },
  ],
  init: (lang) => ({ aeiou: AEIOU(lang) }),
  example: (lang) => {
    const g = AEIOU(lang);
    g[0].rows[0].answer = L(lang, "Los clientes revisan folletos en la mesa de la agencia de viajes mientras esperan.", "Customers browse brochures on the travel agency table while they wait.");
    g[1].rows[1].answer = L(lang, "Luz blanca intensa; las pantallas de los agentes tienen reflejos.", "Bright white light; agents' screens have glare.");
    g[4].rows[0].answer = L(lang, "Parejas de 30 a 45 años planeando vacaciones familiares.", "Couples aged 30–45 planning family vacations.");
    return { meta: { place: L(lang, "Agencia de viajes, centro", "Travel agency, downtown"), date: "", observer: "" }, aeiou: g };
  },
};

const OBS_PHASES = (lang: Lang): RowGroup[] => [
  { id: uid(), title: L(lang, "Inicio de la tarea", "Starting the task"), rows: [...rows([L(lang, "¿Cómo inicia la tarea?", "How does the person start the task?")]), ...rows([L(lang, "¿Encuentra rápido lo que necesita?", "Do they quickly find what they need?")], "yesno"), ...rows([L(lang, "Tiempo para iniciar", "Time to get started")])] },
  { id: uid(), title: L(lang, "Uso del producto", "Using the product"), rows: [...rows([L(lang, "Pasos que realiza", "Steps taken"), L(lang, "Errores o bloqueos", "Errors or blockers")]), ...rows([L(lang, "¿Pide ayuda?", "Do they ask for help?")], "yesno")] },
  { id: uid(), title: L(lang, "Incidentes y estrategias alternas", "Incidents and workarounds"), rows: rows([L(lang, "¿Qué interrumpe la tarea?", "What interrupts the task?"), L(lang, "Estrategias alternas (notas manuales, otro dispositivo, preguntar a alguien)", "Workarounds (manual notes, another device, asking someone)")]) },
  { id: uid(), title: L(lang, "Preguntas rápidas al final", "Quick questions at the end"), rows: rows([L(lang, "¿Qué fue lo más difícil hoy?", "What was hardest today?"), L(lang, "¿Qué cambiarías primero?", "What would you change first?")]) },
];

const observation: DocTemplate = {
  kind: "observation", name: "Observación conductual", category: "Campo y entrevistas", icon: <ScanSearch size={18} />,
  description: "Observa cómo las personas usan realmente un producto en condiciones de campo, fase por fase, con tiempos e incidentes.",
  purpose: "Para entender cómo las personas interactúan realmente con el producto en su contexto",
  question: "¿Qué pasa de verdad cuando la persona usa el producto en condiciones reales?",
  instructions: [
    "Explica que observarás la herramienta, no su desempeño",
    "Documenta cada paso que hace al usar el producto",
    "Registra tiempos y dificultades",
    "Observa problemas reales: señal, GPS, lentitud, errores",
    "Anota estrategias alternas: notas manuales, otro dispositivo, preguntar a otros",
    "Documenta incidentes críticos (lo que interrumpe la tarea)",
    "Al final haz 3–4 preguntas rápidas sobre su experiencia",
  ],
  sections: [
    { id: "meta", type: "fields", title: "Datos de la sesión", span: 12, cols: 2, fields: [{ id: "participant", label: "Nombre / código del participante" }, { id: "context", label: "Zona o contexto", placeholder: "Urbana, rural, oficina, sin señal…" }, { id: "device", label: "Dispositivo / medio" }, { id: "time", label: "Hora del día" }] },
    { id: "script", type: "text", title: "Diálogo de presentación", span: 12, rows: 5 },
    { id: "phases", type: "rowgroups", addGroups: true, title: "Flujo real observado", prompt: "Agrega o renombra fases según el flujo de tu producto. Usa filas Sí / No para comprobaciones rápidas.", span: 12 },
    { id: "photos", type: "gallery", title: "Evidencias (fotos)", span: 12 },
  ],
  init: (lang) => ({ phases: OBS_PHASES(lang) }),
  example: (lang) => ({
    script: lang === "en"
      ? "Hi, my name is ______ and I'll be with you today to learn how you use [product].\nWe want to understand your main pain points, the problems you've had and the opportunities to improve.\nWe're testing the design, not you. There's nothing you can do wrong here."
      : "Hola, mi nombre es ______ y hoy te acompañaré para conocer cómo usas [producto].\nQueremos entender tus principales puntos de dolor, los problemas que has tenido y las oportunidades de mejora.\nEstamos probando el diseño, no a ti. No hay nada que puedas hacer mal.",
    meta: { participant: L(lang, "Gestor 07", "Field agent 07"), context: L(lang, "Rural, señal intermitente", "Rural, intermittent signal"), device: L(lang, "Terminal PAX · moto", "PAX terminal · motorbike"), time: "10:30" },
    phases: (() => {
      const g = OBS_PHASES(lang);
      g[0].rows[0].answer = L(lang, "Sale de la agencia y busca el domicilio con referencias verbales.", "Leaves the branch and looks for the address using verbal references.");
      g[0].rows[2].answer = L(lang, "15 min de traslado", "15 min ride");
      g[1].rows[0].answer = L(lang, "Abre la app, busca al cliente, toma la foto de fachada y registra la visita.", "Opens the app, finds the customer, takes the storefront photo and logs the visit.");
      g[1].rows[1].answer = L(lang, "Error al guardar la foto la segunda vez.", "Error saving the photo on the second try.");
      g[2].rows[0].answer = L(lang, "Se pierde la señal al llegar a la zona rural.", "Signal drops on arrival in the rural area.");
      g[2].rows[1].answer = L(lang, "Abre Google Maps en su celular personal.", "Opens Google Maps on his personal phone.");
      g[3].rows[0].answer = L(lang, "\"Que el GPS no coincide con la dirección\"", "\"The GPS doesn't match the address\"");
      g[3].rows[1].answer = L(lang, "Poder guardar sin conexión.", "Being able to save offline.");
      return g;
    })(),
  }),
};

const diaryStudy: DocTemplate = {
  kind: "diary_study", name: "Diary Study", category: "Campo y entrevistas", icon: <NotebookPen size={18} />,
  description: "Entradas recurrentes del participante durante días o semanas, con los prompts que vas a enviarle y la bitácora de lo que reporta.",
  purpose: "Para capturar comportamientos y decisiones que ocurren a lo largo del tiempo, no en una sola sesión",
  question: "¿Qué hace, piensa o decide esta persona día a día alrededor del problema?",
  instructions: ["Define qué quieres aprender y por cuánto tiempo necesitas observarlo", "Escribe los prompts que le enviarás al participante en cada registro", "Explícale cómo y dónde debe registrar sus entradas (foto, texto, WhatsApp, formulario…)", "Vacía aquí sus entradas y busca patrones al final"],
  sections: [
    { id: "setup", type: "fields", title: "Configuración del estudio", span: 12, cols: 3, fields: [{ id: "duration", label: "Duración", placeholder: "Ej.: 2 semanas" }, { id: "frequency", label: "Frecuencia de registro", placeholder: "Ej.: Una vez al día" }, { id: "participants", label: "Participantes" }] },
    { id: "prompts", type: "list", title: "Prompts para cada registro", prompt: "Lo que le preguntarás o pedirás que registre cada vez.", span: 6 },
    { id: "method", type: "text", title: "Cómo va a registrar sus entradas", prompt: "Foto, nota de voz, texto por WhatsApp, formulario…", span: 6, rows: 4 },
    { id: "log", type: "entries", title: "Bitácora de entradas", prompt: "Vacía aquí cada entrada que te comparta el participante.", span: 12, nameLabel: "Participante y día (ej.: Ana · Día 3)", bodyLabel: "Qué registró o reportó…", addLabel: "Agregar entrada" },
    { id: "patterns", type: "list", title: "Patrones y hallazgos", span: 12 },
  ],
  example: (lang) => ({
    setup: { duration: L(lang, "2 semanas", "2 weeks"), frequency: L(lang, "Una vez al día, al cerrar el negocio", "Once a day, when closing up the shop"), participants: "6" },
    prompts: [L(lang, "¿Qué registraste hoy y cuánto tiempo te tomó?", "What did you log today and how long did it take?"), L(lang, "¿Hubo algún momento de duda o frustración?", "Was there a moment of doubt or frustration?"), L(lang, "¿Qué harías distinto mañana?", "What would you do differently tomorrow?")],
    method: L(lang, "Nota de voz de 1 minuto por WhatsApp al número del estudio, todas las noches.", "A 1-minute voice note over WhatsApp to the study number, every night."),
    log: entries(
      [L(lang, "Ana · Día 1", "Ana · Day 1"), L(lang, "Se le olvidó registrar dos ventas en efectivo y las agregó de memoria al día siguiente.", "She forgot to log two cash sales and added them from memory the next day.")],
      [L(lang, "Ana · Día 4", "Ana · Day 4"), L(lang, "Primera vez que cuadra la caja sin ayuda; dice que ya le toma la mitad del tiempo.", "First time she balances the register without help; says it now takes half the time.")],
    ),
    patterns: [L(lang, "Los primeros 3 días todos cometen al menos un olvido.", "Everyone makes at least one mistake in the first 3 days."), L(lang, "Para el día 5 la mayoría deja de necesitar ayuda.", "By day 5 most no longer need help.")],
  }),
};

// ───────────────────────────────────────── Evaluación
const script: DocTemplate = {
  kind: "usability_script", name: "Guion de prueba de usabilidad", category: "Evaluación", icon: <BookOpenCheck size={18} />,
  description: "Guion para sesiones moderadas: introducción, preguntas de calentamiento, tareas con criterio de éxito y cierre.",
  purpose: "Para que todas las sesiones moderadas sean consistentes",
  question: "¿Qué vas a decir y qué tareas vas a pedir en cada sesión?",
  instructions: ["Ajusta la introducción con tu nombre y el del producto", "Escribe las tareas como escenarios realistas, sin decir dónde hacer clic", "Define el criterio de éxito de cada tarea", "Cuando termines, genera la matriz de resultados con un clic"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "moderator", label: "Moderador(a)" }, { id: "product", label: "Producto" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "intro", type: "text", title: "Introducción", span: 12, rows: 10 },
    { id: "warmup", type: "list", title: "Preguntas para conocer al usuario", span: 6, numbered: true },
    { id: "before", type: "text", title: "Antes de comenzar con las tareas", span: 6, rows: 4 },
    { id: "tasks", type: "entries", title: "Tareas", prompt: "Escenario de la tarea y criterio de éxito.", span: 12, nameLabel: "Escenario de la tarea", bodyLabel: "Criterio de éxito: ¿qué debe lograr y por dónde?", addLabel: "Agregar tarea" },
    { id: "closing", type: "list", title: "Preguntas de cierre", span: 12, numbered: true },
  ],
  example: (lang) => ({
    ...SCRIPT_TEXT(lang),
    meta: { moderator: "Keyci", product: L(lang, "Facturación electrónica", "E-invoicing"), date: "" },
    tasks: entries(
      [L(lang, "Configura la información de facturación electrónica de tu empresa", "Set up your company's e-invoicing information"), L(lang, "Llega a Configuración > Empresa y carga los certificados.", "Reaches Settings > Company and uploads the certificates.")],
      [L(lang, "Crea tu primera factura electrónica", "Create your first e-invoice"), L(lang, "Desde Ingresos > Facturas de venta, usando la numeración electrónica.", "From Income > Sales invoices, using the electronic numbering.")],
      [L(lang, "Anula una factura con una nota de crédito", "Void an invoice with a credit note"), L(lang, "Desde el detalle de la factura, opción Nota de crédito.", "From the invoice detail, Credit note option.")],
    ),
  }),
};

const SCRIPT_TEXT = (lang: Lang) => lang === "en" ? {
    intro: "Hi, my name is ______ and I'll be facilitating this session.\n\nToday we're testing the design of [product]. We want to see people use it to find out how well it works.\n\nWe're testing the design, not you. There's nothing you can do wrong. Please share exactly what you think — honest feedback helps us improve.\n\nAs we go, I'll ask you to do some tasks. Please think out loud and tell me what's going through your mind.\n\nIf you have questions, ask. I may not answer right away because we want to learn what you think, but I'll answer them at the end.\n\nWith your permission, I'll record the audio and the screen so I don't have to take notes now. Please don't share what we see today, as it isn't public yet.\n\nDo you have any questions before we start?",
    warmup: ["What is your occupation?", "Do you use a mobile device for your work?", "Roughly how much time per week do you use [product]?", "On a typical day, when and in what situation do you use it?", "Do you have favorite websites or apps?"],
    before: "For now, don't click anywhere. Just tell me what you see on the screen and where you would start this task… And again, please think out loud.",
    closing: ["Overall, how would you describe your experience?", "What was the most confusing part?", "What would you change first?", "Is there anything else you'd like to tell us?"],
  } : {
    intro: "Hola, mi nombre es ______ y estaré facilitando esta sesión.\n\nHoy estamos probando el diseño de [producto]. Queremos verlo en uso para saber qué tan bien funciona.\n\nQuiero dejar claro que estamos probando el diseño, no a ti. No hay nada que puedas hacer mal ni respuestas correctas o incorrectas. Necesitamos saber honestamente lo que piensas para poder mejorarlo.\n\nA medida que avancemos te pediré que realices algunas tareas. Por favor piensa en voz alta: dime qué pasa por tu mente al realizarlas.\n\nSi tienes preguntas, hazlas. Es posible que no pueda responderlas de inmediato, pero lo haré al final.\n\nCon tu permiso, voy a grabar el audio y la pantalla para no tener que tomar notas ahora. También te pido no compartir lo que veremos hoy, ya que aún no es público.\n\n¿Tienes alguna pregunta antes de comenzar?",
    warmup: ["¿Cuál es tu ocupación?", "¿Usas algún dispositivo móvil como parte de tu trabajo?", "¿Aproximadamente cuánto tiempo a la semana usas [producto]?", "En un día típico, ¿en qué momento y en qué situación lo usas?", "¿Tienes algún sitio web o aplicación favorita?"],
    before: "Por ahora no hagas clic en ningún lado; solo dime qué ves en pantalla y dónde comenzarías esta tarea… Y de nuevo, nos ayuda mucho que pienses en voz alta.",
    closing: ["En general, ¿cómo describirías tu experiencia?", "¿Qué fue lo más confuso?", "¿Qué cambiarías primero?", "¿Hay algo más que quieras contarnos?"],
  };

const timeStudy: DocTemplate = {
  kind: "time_study", name: "Estudio de tiempos", category: "Campo y entrevistas", icon: <Timer size={18} />,
  description: "Una persona observa a otra durante su jornada y registra cada actividad: inicio, fin, categoría y herramienta. El resumen suma las horas por persona, actividad y herramienta, con estimaciones por semana.",
  purpose: "Para saber en qué se va realmente el tiempo de trabajo y cuánto de él pasa en las herramientas que quieres mejorar",
  question: "¿En qué actividades y herramientas se va la jornada de estas personas?",
  instructions: [
    "En Categorías y herramientas, agrega a las personas que vas a observar y ajusta las categorías de actividad y las herramientas a su trabajo",
    "Marca las herramientas que estás midiendo y ponle nombre al grupo (por ejemplo, tu producto)",
    "Planea en Calendario qué día se observa a quién",
    "Durante la observación, registra una fila por actividad: empieza una nueva cada vez que cambia la actividad, la herramienta o el asunto, aunque dure 2 minutos",
    "Elige solo una herramienta principal por fila y anota las demás en Otras herramientas",
    "Revisa el Resumen: horas por persona, por actividad y por herramienta, y la estimación semanal",
    "Para medir un cambio, agrega una ronda «Después» desde el Resumen, observa otra vez y revisa Antes y después",
  ],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "org", label: "Equipo u organización" }, { id: "dates", label: "Fechas", date: "many" }, { id: "goal", label: "Qué queremos saber" }] },
    { id: "study", type: "custom", component: "timestudy", span: 12 },
    { id: "findings", type: "list", title: "Hallazgos principales", span: 6 },
    { id: "next", type: "list", title: "Recomendaciones / siguientes pasos", span: 6 },
  ],
  init: (lang) => ({ study: emptyTimeStudy(lang) }),
  example: (lang) => {
    const { buckets, tools } = defaultLists(lang);
    const [prep, call, , mail, draft, delegate] = buckets;
    const [main, email, phone, chat] = tools;
    const row = (start: string, end: string, bucket: string, tool: string, other: string, ref: string, notes: string) =>
      ({ id: uid(), person: "p", date: "2026-11-02", start, end, bucket, tool, other, ref, notes });
    const study: TimeStudyData = {
      people: [{ id: "p", name: L(lang, "Ejemplo", "Example") }], workdays: 5, keyLabel: "", buckets, tools, schedule: [], rounds: [],
      rows: [
        row("09:00", "09:08", prep.id, main.id, email.name, L(lang, "Cliente A", "Client A"), L(lang, "Leyó el último correo y el historial antes de la llamada", "Read the last email and history before the call")),
        row("09:08", "09:19", call.id, phone.id, main.name, L(lang, "Cliente A", "Client A"), L(lang, "Llamada; enviarán una contrapropuesta el viernes", "Call; they will send a counteroffer by Friday")),
        row("09:19", "09:22", delegate.id, chat.id, "", L(lang, "Cliente A", "Client A"), L(lang, "Pidió a su asistente actualizar el cálculo antes de responder", "Asked their assistant to update the numbers before replying")),
        row("09:22", "09:28", mail.id, email.id, "", L(lang, "Varios", "Multiple"), L(lang, "Bandeja: 4 respuestas, 2 marcadas para después; lo interrumpió una llamada", "Inbox triage: 4 replies sent, 2 flagged for later; interrupted once by a call")),
        row("09:28", "09:43", draft.id, main.id, "Word/PDF", L(lang, "Cliente B", "Client B"), L(lang, "Esquema del informe de la próxima semana", "Outlined next week's report")),
      ],
    };
    return { meta: { org: "", dates: "", goal: L(lang, "Cuánto tiempo pasa el equipo en el sistema principal", "How much time the team spends in the main system") }, study };
  },
};

const results: DocTemplate = {
  kind: "usability_results", name: "Resultados de prueba de usabilidad", category: "Evaluación", icon: <Gauge size={18} />,
  description: "Matriz de tareas × participantes con Pasa / Parcial / Falla y observaciones. La tasa de éxito se calcula sola.",
  purpose: "Para registrar y comunicar qué tan bien completaron las tareas",
  question: "¿Qué tareas se completan con éxito y dónde se atoran?",
  instructions: ["Agrega las tareas y su descripción de éxito", "Agrega una columna por participante", "Marca Pasa, Parcial, Falla o N/A y escribe observaciones", "La tasa de éxito por tarea y la total se calculan automáticamente"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "project", label: "Proyecto" }, { id: "dates", label: "Fechas", date: "many" }, { id: "moderator", label: "Moderador(a)" }] },
    { id: "matrix", type: "custom", component: "usability", span: 12 },
    { id: "findings", type: "list", title: "Hallazgos principales", span: 6 },
    { id: "next", type: "list", title: "Recomendaciones / siguientes pasos", span: 6 },
  ],
  init: () => ({ matrix: {
    tasks: [1, 2, 3, 4].map(() => ({ id: uid(), name: "", success: "" })),
    users: [1, 2, 3, 4].map(() => ({ id: uid(), name: "", profile: "" })), results: {},
  } }),
  example: (lang) => {
    const tasks = [
      [L(lang, "Configurar la información de FE", "Set up e-invoicing info"), L(lang, "Configuración > Empresa y cargar certificados", "Settings > Company and upload certificates")],
      [L(lang, "Configurar la numeración electrónica", "Set up electronic numbering"), L(lang, "Configuración > Numeraciones > Nueva", "Settings > Numbering > New")],
      [L(lang, "Crear la primera factura electrónica", "Create the first e-invoice"), L(lang, "Ingresos > Facturas de venta con numeración electrónica", "Income > Sales invoices with electronic numbering")],
      [L(lang, "Crear una nota de crédito", "Create a credit note"), L(lang, "Desde el detalle de la factura", "From the invoice detail")],
    ].map(([name, success]) => ({ id: uid(), name, success }));
    const users = [["Diana A.", "COL"], ["Diana V.", "COL"], ["Josette C.", L(lang, "CRI · interna", "CRI · internal")], ["Fátima T.", L(lang, "MEX · interna", "MEX · internal")]].map(([name, profile]) => ({ id: uid(), name, profile }));
    const S: [string, string][][] = [
      [["pass", L(lang, "Tuvo inconvenientes al guardar.", "Had trouble saving.")], ["pass", ""], ["fail", L(lang, "Conoce el término con otro nombre.", "Knows the term by another name.")], ["pass", ""]],
      [["fail", L(lang, "No fue claro que debía crear una nueva numeración.", "Wasn't clear she had to create new numbering.")], ["pass", ""], ["pass", ""], ["partial", L(lang, "En MEX no aplica igual.", "Works differently in MEX.")]],
      [["pass", ""], ["pass", L(lang, "La creó desde una remisión.", "Created it from a delivery note.")], ["pass", ""], ["pass", ""]],
      [["na", ""], ["fail", L(lang, "Fue al menú de NC en lugar del detalle.", "Went to the credit-note menu instead of the detail.")], ["na", ""], ["na", ""]],
    ];
    const r: Record<string, { status: string; note: string }> = {};
    tasks.forEach((tk, i) => users.forEach((u, k) => { r[`${tk.id}:${u.id}`] = { status: S[i][k][0], note: S[i][k][1] }; }));
    return {
      meta: { project: L(lang, "Facturación electrónica", "E-invoicing"), dates: "01/10 – 25/11", moderator: "" },
      matrix: { tasks, users, results: r },
      findings: [L(lang, "La numeración electrónica no se entiende como paso obligatorio.", "Electronic numbering isn't understood as a required step."), L(lang, "Los términos varían por país.", "Terms vary by country.")],
      next: [L(lang, "Guiar la configuración inicial con un checklist.", "Guide the initial setup with a checklist."), L(lang, "Adaptar la terminología por país.", "Localize terminology per country.")],
    };
  },
};

const heuristic: DocTemplate = {
  kind: "heuristic_eval", name: "Evaluación heurística", category: "Evaluación", icon: <FileText size={18} />,
  description: "Heurísticas psicológicas de Weinschenk o las 10 de Nielsen, con varios evaluadores, severidad 0–4 y resultados globales automáticos.",
  purpose: "Para detectar problemas de usabilidad con una revisión experta",
  question: "¿Qué principios de usabilidad no cumple el diseño y qué tan grave es cada problema?",
  instructions: ["Cada evaluador revisa el producto por su cuenta, en su pestaña", "Marca Pasa, Falla o N/A en cada punto", "Si falla, asigna la severidad (0 a 4) y explica dónde ocurre", "Revisa los resultados globales: cumplimiento por heurística y problemas priorizados"],
  credit: "Heurísticas psicológicas basadas en Susan Weinschenk (adaptación de jordisan) · Heurísticas de Jakob Nielsen",
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "product", label: "Producto o flujo evaluado" }, { id: "company", label: "Empresa" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "eval", type: "custom", component: "heuristic", span: 12 },
  ],
  init: () => ({ eval: { framework: "weinschenk", product: "", evaluators: [1, 2, 3].map(() => ({ id: uid(), name: "" })), answers: {} } }),
  example: (lang) => {
    const ev = [{ id: uid(), name: "Ana" }, { id: uid(), name: "Luis" }];
    const a: Record<string, { r: string; s: number | null; n: string }> = {};
    const mark = (item: string, e: number, r: string, s: number | null = null, n = "") => { a[`${item}:${ev[e].id}`] = { r, s, n }; };
    mark("w1.1", 0, "fail", 3, L(lang, "El registro pide 14 campos antes de mostrar valor.", "Sign-up asks for 14 fields before showing any value.")); mark("w1.1", 1, "fail", 2);
    mark("w1.4", 0, "pass"); mark("w1.4", 1, "pass");
    mark("w3.2", 0, "fail", 4, L(lang, "No se puede deshacer al eliminar un pedido.", "You can't undo deleting an order.")); mark("w3.2", 1, "fail", 3);
    mark("w4.5", 0, "pass"); mark("w4.5", 1, "fail", 1, L(lang, "El verde se usa para alertas y para éxito.", "Green is used both for alerts and success."));
    return { meta: { product: L(lang, "App de pedidos · checkout", "Ordering app · checkout"), company: "", date: "" }, eval: { framework: "weinschenk", product: "", evaluators: ev, answers: a } };
  },
};

// ───────────────────────────────────────── Design
/** Yes / No checklist groups: [group title, rows][], both already in the document's language. */
const checks = (groups: [string, string[]][]): RowGroup[] => groups.map(([title, labels]) => ({ id: uid(), title, rows: rows(labels, "yesno") }));
const link = (url: string, title: string, note = ""): LinkItem => ({ id: uid(), url, title, note });

const SHARE_CHECKS = (lang: Lang) => checks(lang === "en" ? [
  ["Access", ["Anyone with the link can open it (no access request)", "Comments are on or off on purpose", "The link opens the right page or starting frame", "Nothing private or confidential is visible"]],
  ["Content", ["No lorem ipsum or placeholder text left", "Real or realistic data", "Images and icons load", "Screens marked as work in progress where they are"]],
  ["Experience", ["Every hotspot leads somewhere (no dead ends)", "It opens at the device size it was designed for", "Tested once in an incognito window", "It says what to look at, and what is not ready"]],
] : [
  ["Acceso", ["Cualquiera con el link puede abrirlo (sin pedir acceso)", "Los comentarios están activados o desactivados a propósito", "El link abre la página o el frame inicial correcto", "No se ve nada privado o confidencial"]],
  ["Contenido", ["No queda lorem ipsum ni texto de relleno", "Datos reales o realistas", "Las imágenes e íconos cargan", "Las pantallas en progreso están marcadas"]],
  ["Experiencia", ["Cada zona clicable lleva a algún lado (sin callejones sin salida)", "Abre en el tamaño de dispositivo para el que se diseñó", "Se probó una vez en una ventana de incógnito", "Dice qué revisar y qué no está listo"]],
]);

const prototypeShare: DocTemplate = {
  kind: "prototype_share", name: "Prototipos compartidos", category: "Diseño", icon: <Presentation size={18} />,
  description: "Reúne los links de Figma y Claude con su vista previa en vivo, y revisa cada prototipo antes de compartirlo.",
  purpose: "Para que quien abra el prototipo vea lo que tiene que ver, sin sorpresas",
  question: "¿Qué prototipos vas a compartir, con quién, y están listos para verse?",
  instructions: [
    "Pega el link de Figma (diseño, prototipo o FigJam), de un sitio de Figma Make o de Claude",
    "Para ver un artifact de Claude en vivo, publícalo y pega su código para insertar (Get embed code)",
    "Si un link no se puede mostrar, sube una captura como vista previa",
    "Revisa la lista antes de mandar el link",
  ],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "audience", label: "Para quién", placeholder: "Ej.: Stakeholders de producto" }, { id: "goal", label: "Qué deben revisar" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "links", type: "links", title: "Prototipos", prompt: "Figma, FigJam, Figma Make o artifacts de Claude. Cada link muestra su vista previa.", span: 12 },
    { id: "check", type: "rowgroups", title: "Revisión antes de compartir", span: 12 },
    { id: "not_ready", type: "list", title: "Lo que todavía no está listo", span: 6 },
    { id: "asks", type: "list", title: "Preguntas para quien lo revise", span: 6 },
  ],
  init: (lang) => ({ check: SHARE_CHECKS(lang) }),
  example: (lang) => ({
    meta: { audience: L(lang, "Equipo de producto y ventas", "Product and sales team"), goal: L(lang, "El nuevo flujo de checkout", "The new checkout flow"), date: "" },
    links: [link("https://www.figma.com/proto/…/Checkout", "Checkout v2", L(lang, "Empieza en Carrito y paga con tarjeta guardada.", "Start at Cart and pay with a saved card."))],
    not_ready: [L(lang, "Los estados de error del pago", "Payment error states"), L(lang, "La versión de escritorio", "The desktop version")],
    asks: [L(lang, "¿Se entiende cuánto vas a pagar antes de confirmar?", "Is it clear how much you will pay before you confirm?")],
  }),
};

const QUALITY_BAR = (lang: Lang) => checks(lang === "en" ? [
  ["Exploration", ["The problem and who it is for are written down", "At least three different directions", "Each direction says what it gives up"]],
  ["Concept", ["The main flow works from start to finish", "It uses the design system's components and tokens", "Real content, not placeholder text", "The riskiest assumption has been tested with someone"]],
  ["Ready for review", ["Every state is designed: empty, loading, error, success", "Text contrast meets WCAG AA", "Mobile and desktop are covered", "Copy is final or marked as draft"]],
  ["Ready for development", ["Handoff spec is complete", "Interactions and motion are specified", "Edge cases and long content are covered", "Open questions are answered or have an owner"]],
] : [
  ["Exploración", ["El problema y para quién es están por escrito", "Al menos tres direcciones distintas", "Cada dirección dice a qué renuncia"]],
  ["Concepto", ["El flujo principal funciona de principio a fin", "Usa los componentes y tokens del design system", "Contenido real, no texto de relleno", "El supuesto más riesgoso ya se probó con alguien"]],
  ["Listo para revisión", ["Todos los estados están diseñados: vacío, cargando, error, éxito", "El contraste del texto cumple WCAG AA", "Móvil y escritorio están cubiertos", "Los textos son finales o están marcados como borrador"]],
  ["Listo para desarrollo", ["La especificación de entrega está completa", "Las interacciones y animaciones están especificadas", "Los casos límite y textos largos están cubiertos", "Las preguntas abiertas tienen respuesta o responsable"]],
]);

const qualityBar: DocTemplate = {
  kind: "design_quality_bar", name: "Estándar de calidad del diseño", category: "Diseño", icon: <BadgeCheck size={18} />,
  description: "Qué tiene que cumplir un diseño en cada etapa, de la exploración a la entrega, para que el equipo juzgue con el mismo criterio.",
  purpose: "Para que todos sepan qué se espera de un diseño en cada etapa",
  question: "¿Qué tiene que cumplir este diseño para pasar a la siguiente etapa?",
  instructions: ["Ajusta los criterios de cada etapa a tu equipo", "No pidas a una exploración lo mismo que a un diseño listo para desarrollo", "Marca Sí o No en cada criterio al revisar un diseño", "Agrega ejemplos que cumplen el estándar"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "product", label: "Producto o equipo" }, { id: "owner", label: "Responsable" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "bar", type: "rowgroups", addGroups: true, title: "El estándar por etapa", prompt: "Agrega, quita o renombra etapas y criterios según tu proceso.", span: 12 },
    { id: "never", type: "list", title: "Lo que nunca pasa a la siguiente etapa", span: 6 },
    { id: "owners", type: "list", title: "Quién decide en cada etapa", span: 6 },
    { id: "examples", type: "links", title: "Ejemplos que cumplen el estándar", span: 12 },
  ],
  init: (lang) => ({ bar: QUALITY_BAR(lang) }),
  example: (lang) => ({
    never: [L(lang, "Texto que no se puede leer por falta de contraste", "Text that can't be read for lack of contrast"), L(lang, "Un flujo sin estado de error", "A flow with no error state")],
    owners: [L(lang, "Exploración y concepto: el diseñador con su líder", "Exploration and concept: the designer with their lead"), L(lang, "Listo para desarrollo: diseño y desarrollo juntos", "Ready for development: design and engineering together")],
  }),
};

const A11Y_CHECKS = (lang: Lang) => checks(lang === "en" ? [
  ["Color and contrast", ["Body text has at least 4.5:1 contrast", "Large text and icons have at least 3:1", "Color is never the only way to show meaning", "Focus and selected states are visible"]],
  ["Text and typography", ["Body text is 16 px or larger", "The layout holds with text at 200%", "Headings follow a logical order", "Links say where they go"]],
  ["Targets and layout", ["Touch targets are at least 24 × 24 px (44 recommended)", "It works in portrait and landscape", "Nothing needs a precise gesture without an alternative"]],
  ["Keyboard and focus", ["The focus order follows the visual order", "Every action can be done with the keyboard", "Dialogs trap and return focus"]],
  ["Screen readers", ["Images have alt text written down", "Icon buttons have a name", "Form fields have visible labels", "Status messages are announced"]],
  ["Motion and time", ["Motion respects reduce motion", "Nothing flashes more than 3 times a second", "Time limits can be extended"]],
  ["Forms and errors", ["Errors say what went wrong and how to fix it", "Required fields are marked in text, not only color", "Input is not lost after an error"]],
] : [
  ["Color y contraste", ["El texto tiene contraste de al menos 4.5:1", "El texto grande y los íconos tienen al menos 3:1", "El color nunca es la única forma de comunicar algo", "Los estados de foco y selección se ven"]],
  ["Texto y tipografía", ["El texto principal es de 16 px o más", "El diseño aguanta el texto al 200%", "Los encabezados siguen un orden lógico", "Los links dicen a dónde llevan"]],
  ["Áreas táctiles y diseño", ["Las áreas táctiles miden al menos 24 × 24 px (44 recomendado)", "Funciona en vertical y horizontal", "Nada exige un gesto preciso sin alternativa"]],
  ["Teclado y foco", ["El orden del foco sigue el orden visual", "Todas las acciones se pueden hacer con teclado", "Los diálogos atrapan y devuelven el foco"]],
  ["Lectores de pantalla", ["Las imágenes tienen texto alternativo escrito", "Los botones de ícono tienen nombre", "Los campos tienen etiquetas visibles", "Los mensajes de estado se anuncian"]],
  ["Movimiento y tiempo", ["Las animaciones respetan reducir movimiento", "Nada parpadea más de 3 veces por segundo", "Los límites de tiempo se pueden ampliar"]],
  ["Formularios y errores", ["Los errores dicen qué pasó y cómo corregirlo", "Los campos obligatorios se marcan con texto, no solo con color", "No se pierde lo escrito después de un error"]],
]);

const a11yReview: DocTemplate = {
  kind: "accessibility_review", name: "Revisión de accesibilidad del diseño", category: "Diseño", icon: <Accessibility size={18} />,
  description: "Revisión WCAG 2.2 AA en la etapa de diseño: contraste, texto, áreas táctiles, foco, lectores de pantalla, movimiento y formularios.",
  purpose: "Para encontrar barreras de accesibilidad antes de que lleguen a código",
  question: "¿Quién no podría usar este diseño, y qué hay que cambiar?",
  instructions: ["Revisa una pantalla o flujo a la vez", "Marca Sí o No en cada punto; los que no aplican, déjalos vacíos", "Registra cada problema con su criterio WCAG y cómo resolverlo", "Lo que solo se puede comprobar en código, anótalo al final"],
  credit: "Basado en las WCAG 2.2, nivel AA (W3C)",
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "screen", label: "Pantalla o flujo revisado" }, { id: "reviewer", label: "Revisor(a)" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "designs", type: "links", title: "Diseños revisados", span: 12 },
    { id: "checks", type: "rowgroups", title: "Puntos de revisión", span: 12 },
    { id: "issues", type: "entries", title: "Problemas encontrados", span: 12, nameLabel: "Problema y dónde ocurre", bodyLabel: "Criterio WCAG, severidad y cómo resolverlo", addLabel: "Agregar problema" },
    { id: "in_code", type: "list", title: "Por comprobar en código", span: 12 },
  ],
  init: (lang) => ({ checks: A11Y_CHECKS(lang) }),
  example: (lang) => ({
    issues: entries([L(lang, "Botón gris claro en Pagar", "Light grey Pay button"), L(lang, "1.4.3 Contraste (mínimo) · Alta · Contraste 2.8:1. Usar el color primario oscuro.", "1.4.3 Contrast (minimum) · High · 2.8:1 contrast. Use the dark primary color.")]),
    in_code: [L(lang, "Que el error de la tarjeta se anuncie al lector de pantalla", "That the card error is announced to screen readers")],
  }),
};

const SAMENESS_CHECKS = (lang: Lang) => checks(lang === "en" ? [
  ["Defaults left as they came", ["The tool's or library's default typeface", "The default palette or a stock gradient", "Hero with a centered title and two buttons", "A grid of three identical cards", "Stock icons or illustrations not adapted", "Components with the library's default style", "Generic copy (\"Welcome to…\", \"Get started\")", "The same layout as the main competitor"]],
] : [
  ["Valores por defecto sin cambiar", ["La tipografía por defecto de la herramienta o librería", "La paleta por defecto o un degradado genérico", "Hero con título centrado y dos botones", "Una cuadrícula de tres tarjetas iguales", "Íconos o ilustraciones de stock sin adaptar", "Componentes con el estilo por defecto de la librería", "Textos genéricos (\"Bienvenido a…\", \"Empieza ahora\")", "El mismo layout que el competidor principal"]],
]);

const sameness: DocTemplate = {
  kind: "sameness_check", name: "Revisión de diseño genérico", category: "Diseño", icon: <Fingerprint size={18} />,
  description: "Encuentra los valores por defecto que hacen que un diseño se vea como cualquier otro, y decide qué lo hace propio.",
  purpose: "Para que el diseño se reconozca como tuyo y no como una plantilla",
  question: "¿Qué partes de este diseño podrían ser de cualquier otro producto?",
  instructions: ["Pon el diseño junto a dos o tres competidores", "Marca Sí en cada valor por defecto que siga sin cambiar", "Por cada uno, anota por qué se siente genérico y qué lo haría propio", "No todo tiene que cambiar: cambia lo que la gente ve primero"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "product", label: "Producto o pantalla" }, { id: "reviewer", label: "Revisor(a)" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "designs", type: "links", title: "Diseño revisado", span: 12 },
    { id: "checks", type: "rowgroups", addGroups: true, title: "Valores por defecto", span: 12 },
    { id: "found", type: "entries", title: "Lo genérico que encontramos", span: 12, nameLabel: "Qué es genérico", bodyLabel: "Por qué se siente genérico y qué lo haría propio", addLabel: "Agregar hallazgo" },
    { id: "ours", type: "list", title: "Lo que hace este diseño nuestro", span: 6 },
    { id: "compared", type: "list", title: "Competidores y referencias comparados", span: 6 },
  ],
  init: (lang) => ({ checks: SAMENESS_CHECKS(lang) }),
  example: (lang) => ({
    found: entries([L(lang, "Hero con degradado morado", "Purple gradient hero"), L(lang, "Lo usan tres de los cinco competidores. Usar la foto de producto real y el verde de la marca.", "Three of five competitors use it. Use the real product photo and the brand green.")]),
    ours: [L(lang, "La voz cercana de los textos", "The warm voice of the copy"), L(lang, "Fotos reales de las tiendas", "Real photos of the stores")],
    compared: ["Competidor A", "Competidor B"],
  }),
};

const critiqueBrief: DocTemplate = {
  kind: "critique_brief", name: "Brief de sesión de crítica", category: "Diseño", icon: <MessageSquareQuote size={18} />,
  description: "Prepara una crítica de diseño alrededor de una sola pregunta, y convierte las notas de la sesión en acciones.",
  purpose: "Para que una crítica responda lo que necesitas y no se vuelva una lista de gustos",
  question: "¿Qué pregunta necesitas que esta crítica responda?",
  instructions: ["Escribe una sola pregunta: es lo que la sesión debe responder", "Comparte el contexto y lo que ya está decidido antes de mostrar el diseño", "Pide comentarios sobre el objetivo, no sobre gustos", "Al final, acuerden acciones con responsable"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "presenter", label: "Presenta" }, { id: "facilitator", label: "Facilita" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "question", type: "text", title: "La pregunta", prompt: "Una sola pregunta que quieres que la crítica responda.", span: 12, rows: 2 },
    { id: "designs", type: "links", title: "Qué vamos a ver", span: 12 },
    { id: "context", type: "text", title: "Contexto", prompt: "Problema, usuario, restricciones y en qué etapa está el diseño.", span: 6, rows: 4 },
    { id: "out_of_scope", type: "list", title: "Ya decidido o fuera de alcance", span: 6 },
    { id: "feedback", type: "entries", title: "Notas de la sesión", span: 12, nameLabel: "Quién y sobre qué parte", bodyLabel: "Comentario", addLabel: "Agregar nota" },
    { id: "actions", type: "entries", title: "Acciones acordadas", span: 12, nameLabel: "Acción", bodyLabel: "Responsable, fecha y la nota de la que sale", addLabel: "Agregar acción" },
  ],
  example: (lang) => ({
    question: L(lang, "¿Se entiende en 5 segundos cuál es el siguiente paso después de pagar?", "Is the next step after paying clear within 5 seconds?"),
    context: L(lang, "El 30% de los usuarios abandona después del pago sin activar su cuenta. Es un concepto, no un diseño final.", "30% of users leave after paying without activating their account. This is a concept, not a final design."),
    out_of_scope: [L(lang, "La paleta de colores", "The color palette"), L(lang, "Los métodos de pago", "Payment methods")],
    feedback: entries([L(lang, "Luis · pantalla de confirmación", "Luis · confirmation screen"), L(lang, "El botón de activar compite con el de descargar recibo.", "The activate button competes with the download receipt button.")]),
    actions: entries([L(lang, "Un solo botón principal en confirmación", "One primary button on confirmation"), L(lang, "Ana · viernes · nota de Luis", "Ana · Friday · Luis's note")]),
  }),
};

const ACCESSIBLE_SESSION_CHECKS = (lang: Lang) => checks(lang === "en" ? [
  ["Recruiting and consent", ["Recruited through disability organizations or communities", "Consent form in an accessible format (screen reader, large print, easy read)", "Asked which assistive technology and settings each person uses", "Compensation reflects any extra time"]],
  ["Before the session", ["The prototype was tested with that assistive technology", "The session tool works with screen readers and keyboard", "Captions or an interpreter are booked if needed", "Extra time and breaks are planned"]],
  ["During the session", ["The participant uses their own device and settings", "Tasks are read aloud and also given in writing", "We ask before helping", "We note the assistive technology for every barrier"]],
  ["After", ["Recordings and notes are stored without identifying disability publicly", "Findings are shared back with participants who asked for them"]],
] : [
  ["Reclutamiento y consentimiento", ["Se reclutó con organizaciones o comunidades de personas con discapacidad", "El consentimiento está en formato accesible (lector de pantalla, letra grande, lectura fácil)", "Se preguntó qué tecnología de asistencia y ajustes usa cada persona", "El pago contempla el tiempo extra"]],
  ["Antes de la sesión", ["Se probó el prototipo con esa tecnología de asistencia", "La herramienta de la sesión funciona con lector de pantalla y teclado", "Hay subtítulos o intérprete si hace falta", "Se planearon tiempo extra y descansos"]],
  ["Durante la sesión", ["La persona usa su propio dispositivo y ajustes", "Las tareas se leen en voz alta y también se dan por escrito", "Preguntamos antes de ayudar", "Anotamos la tecnología de asistencia en cada barrera"]],
  ["Después", ["Grabaciones y notas se guardan sin exponer la discapacidad de nadie", "Se comparten los hallazgos con quien lo pidió"]],
]);

const accessibleSessions: DocTemplate = {
  kind: "accessible_sessions", name: "Sesiones de prueba accesibles", category: "Evaluación", icon: <PersonStanding size={18} />,
  description: "Prepara y registra pruebas de usabilidad con personas con discapacidad: participantes, ajustes, lista de preparación y barreras encontradas.",
  purpose: "Para probar con las personas que más barreras encuentran, con respeto y sin improvisar",
  question: "¿Qué barreras encuentran las personas que usan tecnología de asistencia?",
  instructions: ["Pregunta a cada persona qué necesita; no lo supongas", "Prueba el prototipo con su tecnología de asistencia antes de la sesión", "Deja que use su propio dispositivo y ajustes", "Registra cada barrera junto con la tecnología con la que ocurrió"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "study", label: "Estudio o producto" }, { id: "dates", label: "Fechas", date: "many" }, { id: "moderator", label: "Moderador(a)" }] },
    { id: "participants", type: "entries", title: "Participantes", span: 12, nameLabel: "Participante y tecnología de asistencia", bodyLabel: "Necesidades, ajustes acordados y cómo prefiere comunicarse", addLabel: "Agregar participante" },
    { id: "prep", type: "rowgroups", title: "Lista de preparación", span: 12 },
    { id: "barriers", type: "entries", title: "Barreras encontradas", span: 12, nameLabel: "Participante · tarea", bodyLabel: "Qué pasó, dónde y con qué tecnología", addLabel: "Agregar barrera" },
    { id: "findings", type: "list", title: "Hallazgos de accesibilidad", span: 12 },
  ],
  init: (lang) => ({ prep: ACCESSIBLE_SESSION_CHECKS(lang) }),
  example: (lang) => ({
    participants: entries([L(lang, "P1 · VoiceOver en iPhone", "P1 · VoiceOver on iPhone"), L(lang, "Ciega desde nacimiento. Prefiere instrucciones por voz; sesión de 75 min con un descanso.", "Blind since birth. Prefers spoken instructions; 75 min session with one break.")]),
    barriers: entries([L(lang, "P1 · Pagar", "P1 · Pay"), L(lang, "VoiceOver lee \"botón\" en el ícono de tarjeta, sin nombre. No pudo elegir la tarjeta guardada.", "VoiceOver reads \"button\" on the card icon, with no name. Couldn't pick the saved card.")]),
  }),
};

const HANDOFF_STATES = (lang: Lang) => checks([[L(lang, "Estados cubiertos", "States covered"), lang === "en"
  ? ["Default", "Hover", "Focus", "Pressed", "Disabled", "Loading", "Empty", "Error", "Success", "Offline", "Long content and long names"]
  : ["Normal", "Hover", "Foco", "Presionado", "Deshabilitado", "Cargando", "Vacío", "Error", "Éxito", "Sin conexión", "Contenido y nombres largos"]]]);

const handoffSpec: DocTemplate = {
  kind: "handoff_spec", name: "Especificación de entrega a desarrollo", category: "Diseño", icon: <PackageCheck size={18} />,
  description: "Todo lo que desarrollo necesita para construir el diseño sin adivinar: pantallas, estados, interacciones, tokens, accesibilidad y casos límite.",
  purpose: "Para que nada se quede a la imaginación de quien lo construye",
  question: "¿Qué necesita saber desarrollo para construir esto tal como se diseñó?",
  instructions: ["Liga los archivos de diseño exactos que se van a construir", "Describe cada pantalla o componente: layout, espaciado, tokens y comportamiento responsivo", "Marca cada estado que ya está diseñado", "Revisen juntos las preguntas abiertas antes de empezar"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 2, fields: [{ id: "feature", label: "Funcionalidad" }, { id: "designer", label: "Diseño" }, { id: "developer", label: "Desarrollo" }, { id: "date", label: "Fecha de entrega", date: "one" }] },
    { id: "files", type: "links", title: "Archivos de diseño", span: 12 },
    { id: "screens", type: "entries", title: "Pantallas y componentes", span: 12, nameLabel: "Pantalla o componente", bodyLabel: "Layout, espaciado, tokens y comportamiento responsivo", addLabel: "Agregar pantalla" },
    { id: "states", type: "rowgroups", title: "Estados", span: 12 },
    { id: "interactions", type: "entries", title: "Interacciones y animaciones", span: 12, nameLabel: "Interacción", bodyLabel: "Disparador, duración, curva y qué pasa si se interrumpe", addLabel: "Agregar interacción" },
    { id: "tokens", type: "list", title: "Tokens usados", span: 6 },
    { id: "a11y", type: "list", title: "Notas de accesibilidad", prompt: "Orden del foco, etiquetas y anuncios para lectores de pantalla.", span: 6 },
    { id: "edge_cases", type: "list", title: "Casos límite", span: 6 },
    { id: "open", type: "list", title: "Preguntas abiertas", span: 6 },
  ],
  init: (lang) => ({ states: HANDOFF_STATES(lang) }),
  example: (lang) => ({
    meta: { feature: L(lang, "Guardar tarjeta en el checkout", "Save card at checkout"), designer: "", developer: "", date: "" },
    screens: entries([L(lang, "Formulario de tarjeta", "Card form"), L(lang, "Columna de 480 px en escritorio, ancho completo en móvil. Espaciado space-4 entre campos. Botón primario fijo abajo en móvil.", "480 px column on desktop, full width on mobile. space-4 between fields. Primary button pinned to the bottom on mobile.")]),
    interactions: entries([L(lang, "Guardar tarjeta", "Save card"), L(lang, "Al tocar Guardar: el botón muestra un spinner, 200 ms ease-out; si falla, vuelve al estado normal y muestra el error arriba.", "On Save: the button shows a spinner, 200 ms ease-out; on failure it returns to normal and shows the error above.")]),
    tokens: ["color.primary.600", "space.4", "radius.md"],
    a11y: [L(lang, "El error se anuncia con aria-live", "The error is announced with aria-live")],
    edge_cases: [L(lang, "Nombre en la tarjeta de más de 40 caracteres", "Cardholder name over 40 characters")],
    open: [L(lang, "¿Se guarda la tarjeta si el pago falla?", "Is the card saved if the payment fails?")],
  }),
};

const DS_MIGRATION = (lang: Lang) => checks([[L(lang, "Migración", "Migration"), lang === "en"
  ? ["Figma library updated and published", "Code component updated", "Documentation updated", "Teams that use it were told", "The old version is marked as deprecated", "Existing usages migrated"]
  : ["Librería de Figma actualizada y publicada", "Componente en código actualizado", "Documentación actualizada", "Se avisó a los equipos que lo usan", "La versión anterior está marcada como obsoleta", "Usos existentes migrados"]]]);

const dsChange: DocTemplate = {
  kind: "ds_change_record", name: "Registro de cambio del design system", category: "Diseño", icon: <History size={18} />,
  description: "Un cambio al design system: qué cambió, por qué, qué afecta, qué rompe y cómo se migra.",
  purpose: "Para que cada cambio al sistema quede explicado y nadie se entere tarde",
  question: "¿Qué cambia en el design system, por qué, y a quién afecta?",
  instructions: ["Un registro por cambio", "Explica por qué, no solo qué", "Liga el antes y el después", "Marca cada paso de la migración cuando quede hecho"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "component", label: "Componente o token" }, { id: "change", label: "Tipo de cambio", placeholder: "Nuevo, modificado, obsoleto o eliminado" }, { id: "version", label: "Versión" }, { id: "date", label: "Fecha", date: "one" }, { id: "author", label: "Autor(a)" }, { id: "approver", label: "Aprobó" }] },
    { id: "what", type: "text", title: "Qué cambió", span: 6, rows: 4 },
    { id: "why", type: "text", title: "Por qué", span: 6, rows: 4 },
    { id: "before_after", type: "links", title: "Antes y después", span: 12 },
    { id: "affected", type: "list", title: "Pantallas y componentes afectados", span: 6 },
    { id: "breaking", type: "list", title: "Cambios que rompen algo", span: 6 },
    { id: "migration", type: "rowgroups", title: "Plan de migración", span: 12 },
  ],
  init: (lang) => ({ migration: DS_MIGRATION(lang) }),
  example: (lang) => ({
    meta: { component: "Button", change: L(lang, "Modificado", "Changed"), version: "3.2.0", date: "", author: "", approver: "" },
    what: L(lang, "El botón secundario pasa de borde gris a borde del color primario.", "The secondary button moves from a grey border to a primary-colored border."),
    why: L(lang, "El borde gris tenía contraste 1.9:1 contra el fondo y no se reconocía como botón.", "The grey border had 1.9:1 contrast against the background and didn't read as a button."),
    affected: [L(lang, "Diálogos de confirmación", "Confirmation dialogs"), L(lang, "Barra de filtros", "Filter bar")],
    breaking: [L(lang, "Ninguno: mismo tamaño y mismas propiedades", "None: same size and same props")],
  }),
};

const dsRules: DocTemplate = {
  kind: "ds_rules", name: "Reglas del design system para IA", category: "Diseño", icon: <BookMarked size={18} />,
  description: "Las reglas de tu design system escritas para que Claude u otra IA diseñe y programe con ellas: principios, tokens, componentes, siempre y nunca.",
  purpose: "Para que lo que genere la IA se vea y se comporte como tu producto",
  question: "¿Qué tiene que saber una IA para diseñar con tu sistema sin inventar?",
  instructions: ["Escribe reglas concretas, no adjetivos", "Da el nombre exacto de cada token y cuándo usarlo", "Por cada componente: cuándo usarlo y cuándo no", "Descárgalo como Markdown y agrégalo a tu proyecto (por ejemplo, CLAUDE.md o un skill)"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "system", label: "Design system" }, { id: "version", label: "Versión" }, { id: "source", label: "Link a la librería o al código" }] },
    { id: "principles", type: "list", title: "Principios", span: 12, numbered: true },
    { id: "color", type: "entries", title: "Color", span: 6, nameLabel: "Token", bodyLabel: "Valor y cuándo usarlo", addLabel: "Agregar token" },
    { id: "type", type: "entries", title: "Tipografía", span: 6, nameLabel: "Estilo", bodyLabel: "Fuente, tamaño, peso y cuándo usarlo", addLabel: "Agregar estilo" },
    { id: "spacing", type: "entries", title: "Espaciado, radios y sombras", span: 12, nameLabel: "Token", bodyLabel: "Valor y cuándo usarlo", addLabel: "Agregar token" },
    { id: "components", type: "entries", title: "Componentes", span: 12, nameLabel: "Componente", bodyLabel: "Cuándo usarlo, variantes y reglas", addLabel: "Agregar componente" },
    { id: "always", type: "list", title: "Siempre", span: 6 },
    { id: "never", type: "list", title: "Nunca", span: 6 },
    { id: "voice", type: "text", title: "Voz y tono", span: 12, rows: 3 },
  ],
  example: (lang) => ({
    principles: [L(lang, "Claridad antes que decoración", "Clarity before decoration"), L(lang, "Una acción principal por pantalla", "One primary action per screen")],
    color: entries(["color.primary.600", L(lang, "#1F5EFF · botones principales y links. Nunca para texto largo.", "#1F5EFF · primary buttons and links. Never for long text.")]),
    type: entries(["heading.lg", L(lang, "Inter 28/34, 700 · títulos de página", "Inter 28/34, 700 · page titles")]),
    spacing: entries(["space.4", L(lang, "16 px · entre campos de un formulario", "16 px · between form fields")]),
    components: entries(["Button", L(lang, "Primario: una sola vez por pantalla. Secundario: acciones alternas. Nunca dos primarios juntos.", "Primary: once per screen. Secondary: alternative actions. Never two primaries side by side.")]),
    always: [L(lang, "Usar tokens, nunca valores sueltos", "Use tokens, never raw values")],
    never: [L(lang, "Degradados", "Gradients"), L(lang, "Texto gris sobre fondo de color", "Grey text on colored backgrounds")],
    voice: L(lang, "Cercana y directa. Frases cortas. Tuteamos.", "Warm and direct. Short sentences. Second person."),
  }),
};

// ───────────────────────────────────────── Planning: framing, HEART, product context
const problemFraming: DocTemplate = {
  kind: "problem_framing", name: "Brief de definición del problema", category: "Planeación", icon: <Crosshair size={18} />,
  description: "Una página que define el problema antes de buscar soluciones: para quién, qué pasa hoy, por qué importa, qué no sabemos y cómo sabremos que se resolvió.",
  purpose: "Para que todo el equipo resuelva el mismo problema",
  question: "¿Qué problema estamos resolviendo, para quién y por qué ahora?",
  instructions: ["Escribe el problema sin mencionar una solución", "Respalda cada afirmación con evidencia o márcala como supuesto", "Termina con una pregunta “¿Cómo podríamos…?”", "Compártelo y pide que lo corrijan antes de diseñar"],
  sections: [
    { id: "statement", type: "text", title: "El problema en una frase", prompt: "[Usuario] necesita [necesidad] porque [razón], pero hoy [obstáculo].", span: 12, rows: 2 },
    { id: "who", type: "list", title: "Para quién", span: 6 },
    { id: "today", type: "list", title: "Qué pasa hoy", prompt: "Cómo lo resuelven hoy y qué les cuesta.", span: 6 },
    { id: "evidence", type: "list", title: "Evidencia", prompt: "Datos, citas, tickets o estudios que muestran el problema.", span: 6 },
    { id: "assumptions", type: "list", title: "Supuestos", prompt: "Lo que creemos pero no hemos comprobado.", span: 6 },
    { id: "why_now", type: "text", title: "Por qué importa ahora", span: 6, rows: 3 },
    { id: "constraints", type: "list", title: "Restricciones", span: 6 },
    { id: "out_of_scope", type: "list", title: "Fuera de alcance", span: 6 },
    { id: "success", type: "list", title: "Cómo sabremos que se resolvió", span: 6 },
    { id: "hmw", type: "list", title: "¿Cómo podríamos…?", span: 12 },
  ],
  example: (lang) => ({
    statement: L(lang, "Los gerentes de tienda necesitan cuadrar la caja en menos de 10 minutos porque cierran solos, pero hoy les toma 35 y cometen errores.", "Store managers need to balance the register in under 10 minutes because they close alone, but today it takes 35 and they make mistakes."),
    who: [L(lang, "Gerentes de tienda pequeña que cierran solos", "Small-store managers who close alone")],
    today: [L(lang, "Cuentan a mano y pasan los totales a una hoja de cálculo", "They count by hand and copy totals into a spreadsheet")],
    evidence: [L(lang, "40% de los tickets de soporte de noviembre son sobre el cierre", "40% of November support tickets are about closing")],
    assumptions: [L(lang, "El error viene de pasar los totales a mano", "The errors come from copying totals by hand")],
    success: [L(lang, "Cierre en menos de 10 minutos para el 80% de las tiendas", "Closing under 10 minutes for 80% of stores")],
    hmw: [L(lang, "¿Cómo podríamos hacer que la caja se cuadre sola al cerrar?", "How might we make the register balance itself at closing?")],
  }),
};

const HEART = (lang: Lang): RowGroup[] => (lang === "en"
  ? [["H", "Happiness"], ["E", "Engagement"], ["A", "Adoption"], ["R", "Retention"], ["T", "Task success"]]
  : [["H", "Felicidad (Happiness)"], ["E", "Participación (Engagement)"], ["A", "Adopción (Adoption)"], ["R", "Retención (Retention)"], ["T", "Éxito en la tarea (Task success)"]]
).map(([letter, title]) => ({ id: uid(), letter, title, rows: rows(lang === "en"
  ? ["Goal: what do we want to happen?", "Signal: what user behavior or attitude shows it?", "Metric: how do we count it?", "Target and time frame", "Source: where does the data come from?"]
  : ["Objetivo: ¿qué queremos que pase?", "Señal: ¿qué comportamiento o actitud lo muestra?", "Métrica: ¿cómo lo contamos?", "Meta y plazo", "Fuente: ¿de dónde sale el dato?"]) }));

const heartMetrics: DocTemplate = {
  kind: "heart_metrics", name: "Plan de métricas HEART", category: "Planeación", icon: <Activity size={18} />,
  description: "Acuerda cómo medir el éxito con el marco HEART de Google: Felicidad, Participación, Adopción, Retención y Éxito en la tarea, cada una de objetivo a señal a métrica.",
  purpose: "Para acordar qué es el éxito antes de diseñar, y medirlo igual después",
  question: "¿Cómo sabremos que el diseño funcionó?",
  instructions: ["Elige solo las dimensiones que importan para este proyecto; deja las demás vacías", "Ve en orden: objetivo, luego señal, luego métrica", "Pon una meta con plazo a cada métrica", "Revisa que cada dato se pueda medir hoy o anota qué falta"],
  credit: "Marco HEART de Kerry Rodden, Hilary Hutchinson y Xin Fu (Google)",
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "product", label: "Producto o funcionalidad" }, { id: "owner", label: "Responsable" }, { id: "review", label: "Fecha de revisión", date: "one" }] },
    { id: "heart", type: "rowgroups", title: "Objetivos, señales y métricas", span: 12 },
    { id: "baseline", type: "list", title: "Línea base actual", prompt: "Dónde están hoy las métricas, para comparar después.", span: 6 },
    { id: "gaps", type: "list", title: "Lo que todavía no podemos medir", span: 6 },
  ],
  init: (lang) => ({ heart: HEART(lang) }),
  example: (lang) => ({
    heart: (() => {
      const g = HEART(lang);
      g[4].rows[0].answer = L(lang, "Cerrar caja sin ayuda", "Close the register without help");
      g[4].rows[1].answer = L(lang, "Cierres completados sin llamar a soporte", "Closings completed without calling support");
      g[4].rows[2].answer = L(lang, "% de cierres sin ticket de soporte en 24 h", "% of closings with no support ticket within 24 h");
      g[4].rows[3].answer = L(lang, "90% en 3 meses", "90% within 3 months");
      return g;
    })(),
    baseline: [L(lang, "62% de cierres sin ticket", "62% of closings without a ticket")],
    gaps: [L(lang, "No registramos cuánto tarda cada cierre", "We don't log how long each closing takes")],
  }),
};

const productContext: DocTemplate = {
  kind: "product_context", name: "Archivo de contexto del producto", category: "Planeación", icon: <FileCode2 size={18} />,
  description: "Lo esencial del producto en un solo lugar: qué es, para quién, cómo funciona, palabras propias, restricciones y links. Para el equipo y para darle contexto a una IA.",
  purpose: "Para que cualquier persona o IA entienda el producto sin preguntar lo mismo cada vez",
  question: "¿Qué necesita saber alguien nuevo para trabajar en este producto?",
  instructions: ["Escribe para alguien que no conoce el producto", "Usa las palabras que usan tus usuarios", "Mantenlo corto: liga a los documentos largos en vez de copiarlos", "Descárgalo como Markdown y agrégalo a tu proyecto (por ejemplo, CLAUDE.md) para darle contexto a una IA"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "product", label: "Producto" }, { id: "owner", label: "Responsable" }, { id: "updated", label: "Última revisión", date: "one" }] },
    { id: "what", type: "text", title: "Qué es", prompt: "El producto en dos o tres frases.", span: 12, rows: 3 },
    { id: "users", type: "entries", title: "Usuarios principales", span: 12, nameLabel: "Tipo de usuario", bodyLabel: "Qué necesita, cuándo usa el producto y qué le importa", addLabel: "Agregar usuario" },
    { id: "jobs", type: "list", title: "Lo que la gente viene a hacer", span: 6 },
    { id: "flows", type: "list", title: "Flujos principales", span: 6 },
    { id: "glossary", type: "entries", title: "Glosario", span: 12, nameLabel: "Término", bodyLabel: "Qué significa aquí", addLabel: "Agregar término" },
    { id: "constraints", type: "list", title: "Restricciones", prompt: "Técnicas, legales, de marca o de negocio.", span: 6 },
    { id: "metrics", type: "list", title: "Métricas que importan", span: 6 },
    { id: "links", type: "links", title: "Links clave", span: 12 },
  ],
  example: (lang) => ({
    what: L(lang, "App de punto de venta para tiendas pequeñas: registra ventas, controla inventario y cuadra la caja al cerrar.", "Point-of-sale app for small stores: logs sales, tracks stock and balances the register at closing."),
    users: entries([L(lang, "Gerente de tienda", "Store manager"), L(lang, "Abre y cierra la tienda, a menudo solo. Le importa terminar rápido y sin errores.", "Opens and closes the store, often alone. Cares about finishing fast and without errors.")]),
    glossary: entries([L(lang, "Corte", "Cut-off"), L(lang, "El cierre de caja del día, con su reporte.", "The day's register closing, with its report.")]),
  }),
};

// ───────────────────────────────────────── Design: brief, self-critique, debt, review, feedback, impact
const prototypeBrief: DocTemplate = {
  kind: "prototype_brief", name: "Brief del prototipo", category: "Diseño", icon: <FlaskConical size={18} />,
  description: "Para qué es el prototipo antes de hacerlo: la pregunta que responde, para quién, qué tan fiel, qué incluye y qué no.",
  purpose: "Para construir solo lo necesario para responder una pregunta",
  question: "¿Qué pregunta tiene que responder este prototipo?",
  instructions: ["Empieza por la pregunta, no por las pantallas", "Elige la fidelidad más baja que la responda", "Escribe qué no incluye para no construir de más", "Al terminar, liga el prototipo y anota qué se aprendió"],
  sections: [
    { id: "question", type: "text", title: "La pregunta que responde", span: 12, rows: 2 },
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "audience", label: "Quién lo va a usar", placeholder: "Participantes, stakeholders, desarrollo…" }, { id: "fidelity", label: "Fidelidad", placeholder: "Papel, wireframe, alta fidelidad, código" }, { id: "tool", label: "Herramienta", placeholder: "Figma, Figma Make, Claude…" }, { id: "owner", label: "Responsable" }, { id: "due", label: "Fecha", date: "one" }] },
    { id: "in_scope", type: "list", title: "Qué incluye", span: 6 },
    { id: "out_of_scope", type: "list", title: "Qué no incluye", span: 6 },
    { id: "success", type: "list", title: "Qué nos diría que funciona", span: 6 },
    { id: "risks", type: "list", title: "Supuestos que pone a prueba", span: 6 },
    { id: "links", type: "links", title: "El prototipo", span: 12 },
    { id: "learned", type: "list", title: "Qué aprendimos", span: 12 },
  ],
  example: (lang) => ({
    question: L(lang, "¿La gente encuentra cómo pagar con una tarjeta guardada sin ayuda?", "Can people find how to pay with a saved card without help?"),
    meta: { audience: L(lang, "6 clientes frecuentes", "6 frequent customers"), fidelity: L(lang, "Alta fidelidad, solo el checkout", "High fidelity, checkout only"), tool: "Figma", owner: "", due: "" },
    in_scope: [L(lang, "Carrito, pago y confirmación", "Cart, payment and confirmation")],
    out_of_scope: [L(lang, "Registro e inicio de sesión", "Sign-up and sign-in")],
    success: [L(lang, "5 de 6 pagan con la tarjeta guardada en menos de un minuto", "5 of 6 pay with the saved card in under a minute")],
  }),
};

const SELF_CRITIQUE = (lang: Lang) => checks(lang === "en" ? [
  ["The problem", ["I can say in one sentence what problem this solves", "It solves that problem and not a different one", "I know what I'm giving up with this direction"]],
  ["The design", ["The most important thing on each screen is obvious in 5 seconds", "There's one primary action per screen", "Every state is designed: empty, loading, error", "It uses the design system or says why not", "It works with real content and long text"]],
  ["The people", ["Someone new can complete the main task without help", "It's accessible: contrast, focus, labels", "I'd be comfortable defending it in front of a user"]],
] : [
  ["El problema", ["Puedo decir en una frase qué problema resuelve", "Resuelve ese problema y no otro", "Sé a qué renuncio con esta dirección"]],
  ["El diseño", ["Lo más importante de cada pantalla se ve en 5 segundos", "Hay una sola acción principal por pantalla", "Todos los estados están diseñados: vacío, cargando, error", "Usa el design system o dice por qué no", "Funciona con contenido real y textos largos"]],
  ["Las personas", ["Alguien nuevo puede completar la tarea principal sin ayuda", "Es accesible: contraste, foco, etiquetas", "Me sentiría cómodo defendiéndolo frente a un usuario"]],
]);

const selfCritique: DocTemplate = {
  kind: "self_critique", name: "Autocrítica del diseño", category: "Diseño", icon: <ScanEye size={18} />,
  description: "Revisa tu propio diseño con preguntas honestas antes de mostrarlo: qué funciona, qué no y qué vas a cambiar.",
  purpose: "Para llegar a la crítica con los problemas obvios ya resueltos",
  question: "Si alguien más hubiera hecho este diseño, ¿qué le dirías?",
  instructions: ["Deja pasar un rato antes de revisarlo", "Contesta Sí o No con honestidad; un No es información, no un fracaso", "Anota lo más débil del diseño, aunque no sepas cómo arreglarlo", "Decide qué cambias ahora y qué llevas como pregunta a la crítica"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "design", label: "Diseño revisado" }, { id: "stage", label: "Etapa", placeholder: "Exploración, concepto, listo para revisión…" }, { id: "date", label: "Fecha", date: "one" }] },
    { id: "designs", type: "links", title: "Diseño revisado", span: 12 },
    { id: "checks", type: "rowgroups", addGroups: true, title: "Preguntas", span: 12 },
    { id: "strongest", type: "list", title: "Lo más fuerte", span: 6 },
    { id: "weakest", type: "list", title: "Lo más débil", span: 6 },
    { id: "fix_now", type: "list", title: "Lo que cambio ahora", span: 6 },
    { id: "ask", type: "list", title: "Lo que llevo como pregunta a la crítica", span: 6 },
  ],
  init: (lang) => ({ checks: SELF_CRITIQUE(lang) }),
  example: (lang) => ({
    strongest: [L(lang, "El resumen del pedido se entiende de un vistazo", "The order summary reads at a glance")],
    weakest: [L(lang, "El estado de error del pago es solo un texto rojo", "The payment error state is just red text")],
    fix_now: [L(lang, "Diseñar el error con qué pasó y qué hacer", "Design the error with what happened and what to do")],
    ask: [L(lang, "¿Mostrar la tarjeta guardada abierta o cerrada?", "Show the saved card expanded or collapsed?")],
  }),
};

const uxDebt: DocTemplate = {
  kind: "ux_debt", name: "Registro de deuda de UX", category: "Diseño", icon: <Bug size={18} />,
  description: "Los problemas pequeños de experiencia que se ven pero nunca se priorizan: dónde están, a quién afectan, cuánto cuesta arreglarlos y su estado.",
  purpose: "Para que los problemas pequeños no se pierdan y se arreglen de a poco",
  question: "¿Qué problemas de experiencia conocemos y todavía no arreglamos?",
  instructions: ["Un problema por entrada, con dónde ocurre", "Anota impacto (alto, medio, bajo) y esfuerzo para arreglarlo", "Prioriza lo de alto impacto y poco esfuerzo", "Cuando entre a desarrollo, conviértelo en ticket y anota su número"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "product", label: "Producto o área" }, { id: "owner", label: "Responsable" }, { id: "review", label: "Próxima revisión", date: "one" }] },
    { id: "debt", type: "entries", title: "Deuda registrada", span: 12, nameLabel: "Problema y dónde ocurre", bodyLabel: "A quién afecta, impacto, esfuerzo, estado y ticket", addLabel: "Agregar problema" },
    { id: "quick_wins", type: "list", title: "Arreglos rápidos (alto impacto, poco esfuerzo)", span: 6 },
    { id: "fixed", type: "list", title: "Arreglado", span: 6 },
  ],
  example: (lang) => ({
    debt: entries(
      [L(lang, "El buscador no encuentra productos con acento", "Search doesn't find products with accents"), L(lang, "Todos los usuarios · Impacto alto · Esfuerzo bajo · Pendiente", "All users · High impact · Low effort · Open")],
      [L(lang, "Fechas en formato distinto en reportes y pedidos", "Different date formats in reports and orders"), L(lang, "Gerentes · Impacto medio · Esfuerzo bajo · Ticket #142", "Managers · Medium impact · Low effort · Ticket #142")],
    ),
    quick_wins: [L(lang, "Buscador sin distinguir acentos", "Accent-insensitive search")],
  }),
};

const reviewDeck: DocTemplate = {
  kind: "design_review_deck", name: "Revisión de diseño para decidir", category: "Diseño", icon: <Vote size={18} />,
  description: "Lleva un diseño a revisión para obtener una decisión: qué decidir, las opciones con sus pros y contras, tu recomendación y lo que se decidió.",
  purpose: "Para que una revisión termine con una decisión y no solo con comentarios",
  question: "¿Qué decisión necesitas que tomen, y quién la toma?",
  instructions: ["Empieza por la decisión que necesitas, en una frase", "Muestra dos o tres opciones reales, cada una con lo que gana y lo que cuesta", "Da tu recomendación y por qué", "Anota la decisión, quién la tomó y cuándo"],
  sections: [
    { id: "decision", type: "text", title: "La decisión que necesitamos", span: 12, rows: 2 },
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "decider", label: "Quién decide" }, { id: "by", label: "Fecha límite", date: "one" }, { id: "presenter", label: "Presenta" }] },
    { id: "context", type: "text", title: "Contexto", prompt: "El problema, lo que aprendimos y por qué hay que decidir ahora.", span: 12, rows: 4 },
    { id: "options", type: "entries", title: "Opciones", span: 12, nameLabel: "Opción", bodyLabel: "Qué gana, qué cuesta y qué riesgo tiene", addLabel: "Agregar opción" },
    { id: "designs", type: "links", title: "Diseños", span: 12 },
    { id: "recommendation", type: "text", title: "Recomendación", span: 12, rows: 3 },
    { id: "outcome", type: "fields", title: "Decisión", span: 12, cols: 3, fields: [{ id: "chosen", label: "Qué se decidió" }, { id: "who", label: "Quién decidió" }, { id: "when", label: "Cuándo", date: "one" }] },
    { id: "next", type: "list", title: "Siguientes pasos", span: 12 },
  ],
  example: (lang) => ({
    decision: L(lang, "¿Lanzamos el checkout en una sola página o en tres pasos?", "Do we launch the checkout as one page or three steps?"),
    options: entries(
      [L(lang, "Una página", "One page"), L(lang, "Más rápido en pruebas (−20 s). Cuesta rehacer la validación. Riesgo: se ve largo en móvil.", "Faster in tests (−20 s). Costs rebuilding validation. Risk: looks long on mobile.")],
      [L(lang, "Tres pasos", "Three steps"), L(lang, "Reusa lo que hay. Cuesta más abandono en el paso 2.", "Reuses what exists. Costs more drop-off at step 2.")],
    ),
    recommendation: L(lang, "Una página: 5 de 6 participantes terminaron más rápido y nadie se perdió.", "One page: 5 of 6 participants finished faster and nobody got lost."),
  }),
};

const stakeholderFeedback: DocTemplate = {
  kind: "stakeholder_feedback", name: "Registro de comentarios de stakeholders", category: "Diseño", icon: <ListTodo size={18} />,
  description: "Junta los comentarios de stakeholders en un solo lugar y ordénalos: qué haremos, qué consideraremos, qué queda para después y qué no.",
  purpose: "Para responder a cada comentario con una decisión y no perder ninguno",
  question: "¿Qué nos pidieron, y qué vamos a hacer con cada cosa?",
  instructions: ["Registra cada comentario con quién lo dio y cuándo", "Escribe lo que dijo, no tu interpretación", "Ordénalo en una de las cuatro columnas", "Responde a quien lo dio con lo que decidiste"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "project", label: "Proyecto o diseño" }, { id: "round", label: "Ronda de revisión" }, { id: "dates", label: "Fechas", date: "many" }] },
    { id: "log", type: "entries", title: "Comentarios", span: 12, nameLabel: "Quién, cuándo y sobre qué parte", bodyLabel: "Lo que dijo, tal cual", addLabel: "Agregar comentario" },
    { id: "act", type: "notes", color: "green", title: "Lo haremos", span: 6 },
    { id: "consider", type: "notes", color: "blue", title: "Lo consideraremos", span: 6 },
    { id: "later", type: "notes", color: "yellow", title: "Para después", span: 6 },
    { id: "decline", type: "notes", color: "pink", title: "No lo haremos (y por qué)", span: 6 },
  ],
  example: (lang) => ({
    log: entries([L(lang, "Dirección comercial · 3 dic · pantalla de inicio", "Sales lead · Dec 3 · home screen"), L(lang, "\"Los clientes nuevos no saben que existe el plan anual\"", "\"New customers don't know the annual plan exists\"")]),
    act: notes(L(lang, "Mostrar el plan anual en el inicio", "Show the annual plan on the home screen")),
    decline: notes(L(lang, "Agregar un carrusel: las pruebas mostraron que nadie lo ve", "Add a carousel: tests showed nobody sees it")),
  }),
};

const impactWriteup: DocTemplate = {
  kind: "impact_writeup", name: "Reporte de impacto del diseño", category: "Diseño", icon: <TrendingUp size={18} />,
  description: "Lo que el diseño logró después de lanzarse: el problema, qué cambió, las métricas antes y después, la evidencia y lo que aprendimos.",
  purpose: "Para mostrar con datos lo que el diseño aportó",
  question: "¿Qué cambió para los usuarios y para el negocio gracias a este diseño?",
  instructions: ["Espera a tener datos reales después del lanzamiento", "Compara contra la línea base, con el mismo periodo", "Separa lo que causó el diseño de lo que pudo influir además", "Incluye lo que no funcionó: también es un resultado"],
  sections: [
    { id: "meta", type: "fields", span: 12, cols: 3, fields: [{ id: "project", label: "Proyecto" }, { id: "launched", label: "Fecha de lanzamiento", date: "one" }, { id: "period", label: "Periodo medido" }] },
    { id: "problem", type: "text", title: "El problema", span: 6, rows: 3 },
    { id: "change", type: "text", title: "Qué cambiamos", span: 6, rows: 3 },
    { id: "metrics", type: "entries", title: "Métricas antes y después", span: 12, nameLabel: "Métrica", bodyLabel: "Antes → después, y de dónde sale el dato", addLabel: "Agregar métrica" },
    { id: "qualitative", type: "list", title: "Lo que dicen los usuarios", span: 6 },
    { id: "caveats", type: "list", title: "Qué más pudo influir", span: 6 },
    { id: "evidence", type: "links", title: "Evidencia", span: 12 },
    { id: "learned", type: "list", title: "Qué aprendimos", span: 6 },
    { id: "next", type: "list", title: "Siguientes pasos", span: 6 },
  ],
  example: (lang) => ({
    problem: L(lang, "Cerrar caja tomaba 35 minutos y generaba 40% de los tickets de soporte.", "Closing the register took 35 minutes and caused 40% of support tickets."),
    change: L(lang, "Cierre guiado en 3 pasos con conteo automático de ventas con tarjeta.", "A guided 3-step closing with card sales counted automatically."),
    metrics: entries([L(lang, "Tiempo de cierre", "Closing time"), L(lang, "35 min → 9 min (mediana, registro de la app, 30 días)", "35 min → 9 min (median, app log, 30 days)")], [L(lang, "Tickets sobre el cierre", "Closing-related tickets"), L(lang, "40% → 12% del total (mesa de ayuda)", "40% → 12% of all tickets (help desk)")]),
    caveats: [L(lang, "En el mismo mes se capacitó a 20 tiendas", "20 stores were trained the same month")],
  }),
};

export const DOC_TEMPLATES: DocTemplate[] = [blueprint, problemFraming, heartMetrics, productContext, protoPersona, personaCanvas, personaProfile, journey, affinity, empathyMap, stakeholderMap, scamper, crazyEights, cognitiveMap, userFlow, serviceBlueprint, jtbd, interviews, aeiou, observation, timeStudy, diaryStudy, script, results, heuristic, accessibleSessions,
  prototypeShare, critiqueBrief, qualityBar, a11yReview, sameness, handoffSpec, dsChange, dsRules,
  prototypeBrief, selfCritique, uxDebt, reviewDeck, stakeholderFeedback, impactWriteup];
export const docTemplate = (kind: string) => DOC_TEMPLATES.find((d) => d.kind === kind);
export const DOC_ICON = Compass;
export type { DocData };
