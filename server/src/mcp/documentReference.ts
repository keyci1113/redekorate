/**
 * How research documents are shaped, for outside assistants (MCP and /api/v1 callers). A document's `data` is an
 * object keyed by section id; what each value holds depends on the section's type. The section lists mirror
 * web/src/docs/templates.tsx, and documentReference.test.ts fails when they drift apart.
 */

/** date: "one" = a single day, "many" = any number of days. */
export interface DocField { id: string; label: string; date?: "one" | "many" }
export interface DocSection { id: string; type: string; component?: string; title?: string; prompt?: string; fields?: DocField[] }
export interface DocKind { name: string; description: string; sections: DocSection[] }

/** The document kinds the app opens, with their sections in display order. Titles and prompts are the English text. */
export const DOC_KINDS: Record<string, DocKind> = {
  ux_blueprint: {
    name: "UX Project Blueprint",
    description: "Research planning: problem, hard data, hypotheses, UX activities, deliverables and metrics.",
    sections: [
      { id: "problem", type: "list", title: "Assumed problem", prompt: "What problem are we solving? How does the problem show up?" },
      { id: "data", type: "list", title: "Hard data", prompt: "How do we know the problem exists? What evidence do we have?" },
      { id: "questions", type: "list", title: "Outstanding questions", prompt: "What don't we know about the problem? What other data do we need?" },
      { id: "ideal", type: "list", title: "Ideal scenario", prompt: "What does this problem look like once solved? What's the ideal solution?" },
      { id: "activities", type: "list", title: "UX activities", prompt: "Which UX activities help us reach the ideal solution? Which methodologies solve the problem?" },
      { id: "hypothesis", type: "list", title: "Hypothesis", prompt: "Which indicator would tell us we solved the problem? What would happen if we applied a given solution?" },
      { id: "objectives", type: "list", title: "Goals", prompt: "What do we want to achieve with those activities? What do they look like once done?" },
      { id: "tasks", type: "list", title: "Tasks", prompt: "What operational tasks do we need to carry out? Which requirements are essential?" },
      { id: "deliverables", type: "list", title: "Deliverables", prompt: "What documents will come out of the activities? How will we communicate the results?" },
      { id: "metrics", type: "list", title: "Metrics", prompt: "How can we measure the improvements in business terms? How do we measure success?" },
      { id: "value", type: "list", title: "Value", prompt: "What's the overall benefit for the product? Which UX principles do these improvements bring?" },
    ],
  },
  proto_persona: {
    name: "Proto-persona",
    description: "Assumptions about who your users are, before researching. Ideal for defining who to recruit.",
    sections: [
      { id: "photo", type: "image", title: "Photo or sketch" },
      { id: "who", type: "fields", title: "Who are they?", fields: [{ id: "name", label: "Name" }, { id: "type", label: "User type" }, { id: "age", label: "Approximate age" }, { id: "place", label: "Location" }] },
      { id: "facts", type: "notes", title: "Facts", prompt: "Some ideas: gender, age, education, profession, tools they use, skills, responsibilities. Only data that identifies them as a user." },
      { id: "problems", type: "notes", title: "Problems", prompt: "What problem related to your product do they have? E.g.: doesn't have a car and needs to get around the city." },
      { id: "behaviors", type: "notes", title: "Behaviors", prompt: "What do they do today? E.g.: creates documents to measure progress and present it to their team." },
      { id: "needs", type: "notes", title: "Needs and goals", prompt: "What do they want to achieve? E.g.: get home safe and sound without having to call a taxi." },
    ],
  },
  persona_canvas: {
    name: "Persona profile (canvas)",
    description: "Canvas to synthesize a persona from research: goals, context of use, channels and future use.",
    sections: [
      { id: "who", type: "fields", title: "Name and user type", fields: [{ id: "name", label: "Name" }, { id: "type", label: "User type" }, { id: "quote", label: "A phrase that describes them" }] },
      { id: "goals", type: "notes", title: "Goals and purchase intent", prompt: "Needs · Currently looking for… · Behaviors · Special requirements" },
      { id: "fit", type: "notes", title: "User – product fit", prompt: "Predictable behaviors, needs and goals · How does the product help? · How is it better now?" },
      { id: "context", type: "notes", title: "Context of use", prompt: "With whom? · Where? · When? · How much?" },
      { id: "channels", type: "notes", title: "Channels and influencers", prompt: "Messages · Influencers · Communities" },
      { id: "future", type: "notes", title: "Future use", prompt: "Continued use · Change in use · Change in the user" },
    ],
  },
  persona_profile: {
    name: "User persona (deliverable)",
    description: "Final persona sheet to present: bio, personality, experience, goals, frustrations and technologies.",
    sections: [
      { id: "photo", type: "image" },
      { id: "who", type: "fields", title: "General details", fields: [{ id: "trait", label: "Main trait" }, { id: "name", label: "Name" }, { id: "age", label: "Age" }, { id: "status", label: "Marital status" }, { id: "role", label: "Job title" }, { id: "education", label: "Education" }] },
      { id: "quotes", type: "list", title: "Phrases that identify them" },
      { id: "bio", type: "text", title: "Bio" },
      { id: "personality", type: "chips", title: "Personality" },
      { id: "experience", type: "bars", title: "Experience level" },
      { id: "ideal", type: "chips", title: "Ideal user experience" },
      { id: "goals", type: "list", title: "Goals" },
      { id: "must", type: "list", title: "Must do" },
      { id: "mustnot", type: "list", title: "Must not allow" },
      { id: "frustrations", type: "list", title: "Frustrations" },
      { id: "tech", type: "text", title: "Technologies" },
      { id: "interests", type: "bars", title: "Knowledge and interests" },
    ],
  },
  journey_map: {
    name: "User Journey Map",
    description: "Stages, actions, emotions (the curve draws itself), value, barriers and opportunities.",
    sections: [
      { id: "who", type: "fields", fields: [{ id: "persona", label: "Person" }, { id: "scenario", label: "Scenario" }, { id: "goal", label: "User goal" }] },
      { id: "journey", type: "custom", component: "journey" },
    ],
  },
  affinity: {
    name: "Affinity diagram",
    description: "Group each participant's observations, judgments and values into themes to find patterns.",
    sections: [

    ],
  },
  empathy_map: {
    name: "Empathy Map",
    description: "Dice, Piensa, Hace, Siente + dolores y ganancias del usuario.",
    sections: [
      { id: "who", type: "fields", title: "User or segment", fields: [{ id: "name", label: "Name or segment" }, { id: "scenario", label: "Scenario" }, { id: "goal", label: "Goal" }] },
      { id: "says", type: "notes", title: "Says", prompt: "Direct quotes they said or would say out loud." },
      { id: "thinks", type: "notes", title: "Thinks", prompt: "What they think but don't necessarily say." },
      { id: "does", type: "notes", title: "Does", prompt: "Observed actions and behaviors." },
      { id: "feels", type: "notes", title: "Feels", prompt: "Emotions: fears, anxieties, hopes." },
      { id: "pains", type: "notes", title: "Pains", prompt: "Frustrations, obstacles, risks they face." },
      { id: "gains", type: "notes", title: "Gains", prompt: "What they hope to gain; how they measure success." },
    ],
  },
  stakeholder_map: {
    name: "Stakeholder Map",
    description: "Actors, influence and interest around the product, grouped into quadrants to decide how to relate to each one.",
    sections: [
      { id: "context", type: "fields", fields: [{ id: "project", label: "Project" }, { id: "date", label: "Date", date: "one" }] },
      { id: "manage", type: "notes", title: "High power · High interest — Manage closely", prompt: "Involve them actively; they're key to the project's success." },
      { id: "satisfy", type: "notes", title: "High power · Low interest — Keep satisfied", prompt: "Keep them informed of what matters, without overwhelming them." },
      { id: "inform", type: "notes", title: "Low power · High interest — Keep informed", prompt: "Share progress with them; they can influence others' opinions." },
      { id: "monitor", type: "notes", title: "Low power · Low interest — Monitor", prompt: "Minimal follow-up effort." },
    ],
  },
  scamper: {
    name: "SCAMPER",
    description: "Seven questions (Substitute, Combine, Adapt, Modify, Put to another use, Eliminate, Rearrange) to generate ideas about a product, service or problem. Each letter is a list; aim for three proposals each.",
    sections: [
      { id: "context", type: "fields", fields: [{ id: "subject", label: "Product, service or problem" }, { id: "date", label: "Date", date: "one" }] },
      { id: "substitute", type: "list", title: "S · Substitute", prompt: "What could you substitute to improve it?" },
      { id: "combine", type: "list", title: "C · Combine", prompt: "What could you combine to create something better?" },
      { id: "adapt", type: "list", title: "A · Adapt", prompt: "What could you adapt and use in a different way?" },
      { id: "modify", type: "list", title: "M · Modify", prompt: "What would happen if you changed it drastically?" },
      { id: "put_to_use", type: "list", title: "P · Put to another use", prompt: "What else could it be used for?" },
      { id: "eliminate", type: "list", title: "E · Eliminate or reduce", prompt: "What could you remove that would really make things better?" },
      { id: "rearrange", type: "list", title: "R · Rearrange", prompt: "How could you change the order or layout of the parts to add value?" },
      { id: "chosen", type: "list", title: "Chosen ideas", prompt: "The proposals you'll take forward, and why." },
    ],
  },
  crazy_eights: {
    name: "Crazy 8s",
    description: "Eight sketches in eight minutes, one per minute, on a sheet folded into eight panels. People draw in the app; each panel also has the idea in a few words.",
    sections: [
      { id: "context", type: "fields", fields: [{ id: "challenge", label: "Challenge" }, { id: "author", label: "Who sketches" }, { id: "date", label: "Date", date: "one" }] },
      { id: "sketch_1", type: "sketch", title: "Sketch 1" },
      { id: "sketch_2", type: "sketch", title: "Sketch 2" },
      { id: "sketch_3", type: "sketch", title: "Sketch 3" },
      { id: "sketch_4", type: "sketch", title: "Sketch 4" },
      { id: "sketch_5", type: "sketch", title: "Sketch 5" },
      { id: "sketch_6", type: "sketch", title: "Sketch 6" },
      { id: "sketch_7", type: "sketch", title: "Sketch 7" },
      { id: "sketch_8", type: "sketch", title: "Sketch 8" },
      { id: "chosen", type: "list", title: "Chosen ideas", prompt: "The proposals you'll take forward, and why." },
    ],
  },
  cognitive_map: {
    name: "Cognitive Mapping",
    description: "Mapa de conceptos y relaciones que muestra cómo el usuario entiende un sistema.",
    sections: [
      { id: "who", type: "fields", fields: [{ id: "participant", label: "Participant or segment" }, { id: "system", label: "System or topic explored" }] },
      { id: "concepts", type: "chips", title: "Concepts", prompt: "The ideas or elements the user mentions." },
      { id: "relations", type: "entries", title: "Relationships between concepts", prompt: "Describe how one concept connects to another and why." },
      { id: "gaps", type: "list", title: "Gaps or confusions found", prompt: "Differences between the user's mental model and the system's real model." },
    ],
  },
  user_flow: {
    name: "User / Task Flow",
    description: "Diagram of a task's steps, decisions and exits.",
    sections: [
      { id: "who", type: "fields", fields: [{ id: "task", label: "Task or flow" }, { id: "entry", label: "Entry point" }] },
      { id: "steps", type: "list", title: "Flow steps" },
      { id: "decisions", type: "list", title: "Decision points", prompt: "Where does the user choose between different paths? What happens in each case?" },
      { id: "exits", type: "list", title: "Exits", prompt: "Where can the user finish, abandon or exit the flow?" },
    ],
  },
  service_blueprint: {
    name: "Service Blueprint",
    description: "Frontstage, backstage, support processes and physical evidence of the service, stage by stage.",
    sections: [
      { id: "who", type: "fields", fields: [{ id: "service", label: "Service" }, { id: "scenario", label: "Scenario" }, { id: "goal", label: "Customer's goal" }] },
      { id: "photo", type: "image", title: "Customer" },
      { id: "persona", type: "text", title: "Customer persona", prompt: "Who is the customer? Their context, what they expect from the service and what worries them." },
      { id: "blueprint", type: "custom", component: "blueprint" },
      { id: "opportunities", type: "notes", title: "Areas of opportunity", prompt: "Pain points, waits, duplicated steps or hand-off failures between lanes worth improving." },
    ],
  },
  jtbd: {
    name: "Jobs To Be Done",
    description: "Job statements, contexto de la \\",
    sections: [
      { id: "who", type: "fields", fields: [{ id: "product", label: "Product or service" }, { id: "segment", label: "User segment" }] },
      { id: "statement", type: "text", title: "Job Statement", prompt: "When [situation], I want to [motivation], so I can [expected outcome]." },
      { id: "push", type: "notes", title: "Push of the situation", prompt: "What about their current situation pushes them to look for something new?" },
      { id: "pull", type: "notes", title: "Pull of the new", prompt: "What attracts them to the new solution?" },
      { id: "anxiety", type: "notes", title: "Anxiety of the new", prompt: "What worries them or holds them back from switching?" },
      { id: "habit", type: "notes", title: "Habit of the present", prompt: "What makes them stick with what they already use?" },
      { id: "triggers", type: "list", title: "Señales de que está por \\" },
      { id: "competing", type: "list", title: "Qué \\", prompt: "Other products, homemade solutions, or doing nothing." },
    ],
  },
  interview_guide: {
    name: "Interview guide & notes",
    description: "Topic list, open questions and a space to capture notes from each interviewee.",
    sections: [
      { id: "topic", type: "fields", title: "Topic list", fields: [{ id: "main", label: "Main topic to explore" }] },
      { id: "subtopics", type: "notes", title: "Sub-themes", prompt: "Break the main topic into 3 to 5 subtopics." },
      { id: "questions", type: "list", title: "Supporting open questions", prompt: "It's not a script: they're conversation starters." },
      { id: "notes", type: "entries", title: "Interview notes", prompt: "Dump all the notes from each interview here: verbatim quotes, behaviors, shortcuts." },
    ],
  },
  aeiou: {
    name: "AEIOU observation",
    description: "Field observation format: Activities, Environments, Interactions, Objects and Users.",
    sections: [
      { id: "meta", type: "fields", title: "Observation session", fields: [{ id: "place", label: "Place" }, { id: "date", label: "Date and time" }, { id: "observer", label: "Observer" }] },
      { id: "aeiou", type: "rowgroups" },
      { id: "photos", type: "gallery", title: "Photos and sketches" },
    ],
  },
  observation: {
    name: "Behavioral observation",
    description: "Observe how people really use a product in field conditions, phase by phase, with times and incidents.",
    sections: [
      { id: "meta", type: "fields", title: "Session details", fields: [{ id: "participant", label: "Participant name / code" }, { id: "context", label: "Area or context" }, { id: "device", label: "Device / medium" }, { id: "time", label: "Time of day" }] },
      { id: "script", type: "text", title: "Introduction script" },
      { id: "phases", type: "rowgroups", title: "Observed real flow", prompt: "Add or rename phases to match your product flow. Use Yes / No rows for quick checks." },
      { id: "photos", type: "gallery", title: "Evidence (photos)" },
    ],
  },
  diary_study: {
    name: "Diary Study",
    description: "Recurring entries from the participant over days or weeks, with the prompts you'll send them and a log of what they report.",
    sections: [
      { id: "setup", type: "fields", title: "Study setup", fields: [{ id: "duration", label: "Duration" }, { id: "frequency", label: "Logging frequency" }, { id: "participants", label: "Participants" }] },
      { id: "prompts", type: "list", title: "Prompts for each entry", prompt: "What you'll ask them or have them log each time." },
      { id: "method", type: "text", title: "How they'll log their entries", prompt: "Photo, voice note, text over WhatsApp, form…" },
      { id: "log", type: "entries", title: "Entry log", prompt: "Capture every entry the participant shares with you here." },
      { id: "patterns", type: "list", title: "Patterns and findings" },
    ],
  },
  usability_script: {
    name: "Usability test script",
    description: "Script for moderated sessions: introduction, warm-up questions, tasks with success criteria and closing.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "moderator", label: "Moderator" }, { id: "product", label: "Product" }, { id: "date", label: "Date", date: "one" }] },
      { id: "intro", type: "text", title: "Introduction" },
      { id: "warmup", type: "list", title: "Questions to get to know the user" },
      { id: "before", type: "text", title: "Before starting the tasks" },
      { id: "tasks", type: "entries", title: "Tasks", prompt: "Task scenario and success criteria." },
      { id: "closing", type: "list", title: "Closing questions" },
    ],
  },
  time_study: {
    name: "Time study",
    description: "An observer follows a person through their workday and logs every activity: start, end, bucket and tool. The summary adds up hours by person, activity and tool, with weekly estimates.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "org", label: "Team or organization" }, { id: "dates", label: "Dates", date: "many" }, { id: "goal", label: "What we want to learn" }] },
      { id: "study", type: "custom", component: "timestudy" },
      { id: "findings", type: "list", title: "Main findings" },
      { id: "next", type: "list", title: "Recommendations / next steps" },
    ],
  },
  usability_results: {
    name: "Usability test results",
    description: "Tasks × participants matrix with Pass / Partial / Fail and notes. The success rate calculates itself.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "project", label: "Project" }, { id: "dates", label: "Dates", date: "many" }, { id: "moderator", label: "Moderator" }] },
      { id: "matrix", type: "custom", component: "usability" },
      { id: "findings", type: "list", title: "Main findings" },
      { id: "next", type: "list", title: "Recommendations / next steps" },
    ],
  },
  heuristic_eval: {
    name: "Heuristic evaluation",
    description: "Weinschenk's psychological heuristics or Nielsen's 10, with several evaluators, 0–4 severity and automatic overall results.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "product", label: "Product or flow evaluated" }, { id: "company", label: "Company" }, { id: "date", label: "Date", date: "one" }] },
      { id: "eval", type: "custom", component: "heuristic" },
    ],
  },
  accessible_sessions: {
    name: "Accessible test sessions",
    description: "Prepare and log usability tests with disabled people: participants, accommodations, a prep checklist and the barriers found.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "study", label: "Study or product" }, { id: "dates", label: "Dates", date: "many" }, { id: "moderator", label: "Moderator" }] },
      { id: "participants", type: "entries", title: "Participants" },
      { id: "prep", type: "rowgroups", title: "Prep checklist" },
      { id: "barriers", type: "entries", title: "Barriers found" },
      { id: "findings", type: "list", title: "Accessibility findings" },
    ],
  },
  prototype_share: {
    name: "Prototype share deck",
    description: "Collect Figma and Claude links with a live preview, and check each prototype before you share it.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "audience", label: "For whom" }, { id: "goal", label: "What they should review" }, { id: "date", label: "Date", date: "one" }] },
      { id: "links", type: "links", title: "Prototypes", prompt: "Figma, FigJam, Figma Make or Claude artifacts. Each link shows its preview." },
      { id: "check", type: "rowgroups", title: "Check before sharing" },
      { id: "not_ready", type: "list", title: "What isn't ready yet" },
      { id: "asks", type: "list", title: "Questions for the reviewer" },
    ],
  },
  critique_brief: {
    name: "Critique session brief",
    description: "Plan a design critique around one question, and turn the session notes into actions.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "presenter", label: "Presenter" }, { id: "facilitator", label: "Facilitator" }, { id: "date", label: "Date", date: "one" }] },
      { id: "question", type: "text", title: "The question", prompt: "The one question you want the critique to answer." },
      { id: "designs", type: "links", title: "What we'll look at" },
      { id: "context", type: "text", title: "Context", prompt: "Problem, user, constraints and what stage the design is at." },
      { id: "out_of_scope", type: "list", title: "Already decided or out of scope" },
      { id: "feedback", type: "entries", title: "Session notes" },
      { id: "actions", type: "entries", title: "Agreed actions" },
    ],
  },
  design_quality_bar: {
    name: "Design quality bar",
    description: "What a design must meet at each stage, from exploration to handoff, so the team judges by the same standard.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "product", label: "Product or team" }, { id: "owner", label: "Owner" }, { id: "date", label: "Date", date: "one" }] },
      { id: "bar", type: "rowgroups", title: "The bar, by stage", prompt: "Add, remove or rename stages and criteria to fit your process." },
      { id: "never", type: "list", title: "What never moves to the next stage" },
      { id: "owners", type: "list", title: "Who decides at each stage" },
      { id: "examples", type: "links", title: "Examples that meet the bar" },
    ],
  },
  accessibility_review: {
    name: "Accessibility review (design)",
    description: "A WCAG 2.2 AA review at the design stage: contrast, text, touch targets, focus, screen readers, motion and forms.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "screen", label: "Screen or flow reviewed" }, { id: "reviewer", label: "Reviewer" }, { id: "date", label: "Date", date: "one" }] },
      { id: "designs", type: "links", title: "Designs reviewed" },
      { id: "checks", type: "rowgroups", title: "Checkpoints" },
      { id: "issues", type: "entries", title: "Problems found" },
      { id: "in_code", type: "list", title: "To check in code" },
    ],
  },
  sameness_check: {
    name: "Design sameness check",
    description: "Find the defaults that make a design look like any other, and decide what makes it yours.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "product", label: "Product or screen" }, { id: "reviewer", label: "Reviewer" }, { id: "date", label: "Date", date: "one" }] },
      { id: "designs", type: "links", title: "Design reviewed" },
      { id: "checks", type: "rowgroups", title: "Defaults" },
      { id: "found", type: "entries", title: "Defaults found" },
      { id: "ours", type: "list", title: "What makes this design ours" },
      { id: "compared", type: "list", title: "Competitors and references compared" },
    ],
  },
  handoff_spec: {
    name: "Design handoff spec",
    description: "Everything engineering needs to build the design without guessing: screens, states, interactions, tokens, accessibility and edge cases.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "feature", label: "Feature" }, { id: "designer", label: "Design" }, { id: "developer", label: "Engineering" }, { id: "date", label: "Handoff date", date: "one" }] },
      { id: "files", type: "links", title: "Design files" },
      { id: "screens", type: "entries", title: "Screens and components" },
      { id: "states", type: "rowgroups", title: "States" },
      { id: "interactions", type: "entries", title: "Interactions and motion" },
      { id: "tokens", type: "list", title: "Tokens used" },
      { id: "a11y", type: "list", title: "Accessibility notes", prompt: "Focus order, labels and screen reader announcements." },
      { id: "edge_cases", type: "list", title: "Edge cases" },
      { id: "open", type: "list", title: "Open questions" },
    ],
  },
  ds_change_record: {
    name: "Design system change record",
    description: "One design system change: what changed, why, what it affects, what it breaks and how to migrate.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "component", label: "Component or token" }, { id: "change", label: "Type of change" }, { id: "version", label: "Version" }, { id: "date", label: "Date", date: "one" }, { id: "author", label: "Author" }, { id: "approver", label: "Approved by" }] },
      { id: "what", type: "text", title: "What changed" },
      { id: "why", type: "text", title: "Why" },
      { id: "before_after", type: "links", title: "Before and after" },
      { id: "affected", type: "list", title: "Screens and components affected" },
      { id: "breaking", type: "list", title: "Breaking changes" },
      { id: "migration", type: "rowgroups", title: "Migration plan" },
    ],
  },
  ds_rules: {
    name: "Design system rules file",
    description: "Your design system's rules written so Claude or another AI designs and codes with them: principles, tokens, components, always and never.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "system", label: "Design system" }, { id: "version", label: "Version" }, { id: "source", label: "Link to the library or code" }] },
      { id: "principles", type: "list", title: "Principles" },
      { id: "color", type: "entries", title: "Color" },
      { id: "type", type: "entries", title: "Typography" },
      { id: "spacing", type: "entries", title: "Spacing, radii and shadows" },
      { id: "components", type: "entries", title: "Components" },
      { id: "always", type: "list", title: "Always" },
      { id: "never", type: "list", title: "Never" },
      { id: "voice", type: "text", title: "Voice and tone" },
    ],
  },
  problem_framing: {
    name: "Problem framing brief",
    description: "One page that frames the problem before looking for solutions: for whom, what happens today, why it matters, what we don't know and how we'll know it's solved.",
    sections: [
      { id: "statement", type: "text", title: "The problem in one sentence", prompt: "[User] needs [need] because [reason], but today [obstacle]." },
      { id: "who", type: "list", title: "For whom" },
      { id: "today", type: "list", title: "What happens today", prompt: "How they solve it today and what it costs them." },
      { id: "evidence", type: "list", title: "Evidence", prompt: "Data, quotes, tickets or studies that show the problem." },
      { id: "assumptions", type: "list", title: "Assumptions", prompt: "What we believe but haven't checked." },
      { id: "why_now", type: "text", title: "Why it matters now" },
      { id: "constraints", type: "list", title: "Constraints" },
      { id: "out_of_scope", type: "list", title: "Out of scope" },
      { id: "success", type: "list", title: "How we'll know it's solved" },
      { id: "hmw", type: "list", title: "How might we…?" },
    ],
  },
  heart_metrics: {
    name: "HEART metrics plan",
    description: "Agree how to measure success with Google's HEART framework: Happiness, Engagement, Adoption, Retention and Task success, each from goal to signal to metric.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "product", label: "Product or feature" }, { id: "owner", label: "Owner" }, { id: "review", label: "Review date", date: "one" }] },
      { id: "heart", type: "rowgroups", title: "Goals, signals and metrics" },
      { id: "baseline", type: "list", title: "Current baseline", prompt: "Where the metrics are today, to compare later." },
      { id: "gaps", type: "list", title: "What we can't measure yet" },
    ],
  },
  product_context: {
    name: "Product context file",
    description: "The essentials of the product in one place: what it is, who it's for, how it works, its own vocabulary, constraints and links. For the team and to give an AI context.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "product", label: "Product" }, { id: "owner", label: "Owner" }, { id: "updated", label: "Last reviewed", date: "one" }] },
      { id: "what", type: "text", title: "What it is", prompt: "The product in two or three sentences." },
      { id: "users", type: "entries", title: "Main users" },
      { id: "jobs", type: "list", title: "What people come to do" },
      { id: "flows", type: "list", title: "Main flows" },
      { id: "glossary", type: "entries", title: "Glossary" },
      { id: "constraints", type: "list", title: "Constraints", prompt: "Technical, legal, brand or business." },
      { id: "metrics", type: "list", title: "Metrics that matter" },
      { id: "links", type: "links", title: "Key links" },
    ],
  },
  prototype_brief: {
    name: "Prototype brief",
    description: "What the prototype is for before you build it: the question it answers, for whom, how faithful, what's in and what's out.",
    sections: [
      { id: "question", type: "text", title: "The question it answers" },
      { id: "meta", type: "fields", fields: [{ id: "audience", label: "Who will use it" }, { id: "fidelity", label: "Fidelity" }, { id: "tool", label: "Tool" }, { id: "owner", label: "Owner" }, { id: "due", label: "Date", date: "one" }] },
      { id: "in_scope", type: "list", title: "What's in" },
      { id: "out_of_scope", type: "list", title: "What's out" },
      { id: "success", type: "list", title: "What would tell us it works" },
      { id: "risks", type: "list", title: "Assumptions it tests" },
      { id: "links", type: "links", title: "The prototype" },
      { id: "learned", type: "list", title: "What we learned" },
    ],
  },
  self_critique: {
    name: "Design self-critique",
    description: "Review your own design with honest questions before showing it: what works, what doesn't and what you'll change.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "design", label: "Design reviewed" }, { id: "stage", label: "Stage" }, { id: "date", label: "Date", date: "one" }] },
      { id: "designs", type: "links", title: "Design reviewed" },
      { id: "checks", type: "rowgroups", title: "Questions" },
      { id: "strongest", type: "list", title: "Strongest" },
      { id: "weakest", type: "list", title: "Weakest" },
      { id: "fix_now", type: "list", title: "What I'm changing now" },
      { id: "ask", type: "list", title: "What I'm bringing to critique as a question" },
    ],
  },
  ux_debt: {
    name: "UX debt register",
    description: "The small experience issues everyone sees but nobody prioritizes: where they are, who they affect, what fixing them costs and their status.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "product", label: "Product or area" }, { id: "owner", label: "Owner" }, { id: "review", label: "Next review", date: "one" }] },
      { id: "debt", type: "entries", title: "Logged debt" },
      { id: "quick_wins", type: "list", title: "Quick wins (high impact, low effort)" },
      { id: "fixed", type: "list", title: "Fixed" },
    ],
  },
  design_review_deck: {
    name: "Design review deck",
    description: "Take a design to review to get a decision: what to decide, the options with their pros and cons, your recommendation and what was decided.",
    sections: [
      { id: "decision", type: "text", title: "The decision we need" },
      { id: "meta", type: "fields", fields: [{ id: "decider", label: "Who decides" }, { id: "by", label: "Due date", date: "one" }, { id: "presenter", label: "Presenter" }] },
      { id: "context", type: "text", title: "Context", prompt: "The problem, what we learned and why we need to decide now." },
      { id: "options", type: "entries", title: "Options" },
      { id: "designs", type: "links", title: "Designs" },
      { id: "recommendation", type: "text", title: "Recommendation" },
      { id: "outcome", type: "fields", title: "Decision", fields: [{ id: "chosen", label: "What was decided" }, { id: "who", label: "Who decided" }, { id: "when", label: "When", date: "one" }] },
      { id: "next", type: "list", title: "Next steps" },
    ],
  },
  stakeholder_feedback: {
    name: "Stakeholder feedback log",
    description: "Collect stakeholder feedback in one place and sort it: what we'll do, what we'll consider, what waits and what we won't do.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "project", label: "Project or design" }, { id: "round", label: "Review round" }, { id: "dates", label: "Dates", date: "many" }] },
      { id: "log", type: "entries", title: "Comments" },
      { id: "act", type: "notes", title: "We'll do it" },
      { id: "consider", type: "notes", title: "We'll consider it" },
      { id: "later", type: "notes", title: "Later" },
      { id: "decline", type: "notes", title: "We won't (and why)" },
    ],
  },
  impact_writeup: {
    name: "Design impact write-up",
    description: "What the design delivered after launch: the problem, what changed, before-and-after metrics, the evidence and what we learned.",
    sections: [
      { id: "meta", type: "fields", fields: [{ id: "project", label: "Project" }, { id: "launched", label: "Launch date", date: "one" }, { id: "period", label: "Period measured" }] },
      { id: "problem", type: "text", title: "The problem" },
      { id: "change", type: "text", title: "What we changed" },
      { id: "metrics", type: "entries", title: "Metrics before and after" },
      { id: "qualitative", type: "list", title: "What users say" },
      { id: "caveats", type: "list", title: "What else may have influenced it" },
      { id: "evidence", type: "links", title: "Evidence" },
      { id: "learned", type: "list", title: "What we learned" },
      { id: "next", type: "list", title: "Next steps" },
    ],
  },
};

/** Kinds that live in the Architecture section rather than among the research documents. */
export const CANVAS_KINDS = ["diagram", "sitemap", "moodboard"] as const;

/** Every kind create_document takes. Anything else opens as "unknown document type" in the app. */
export const DOCUMENT_KINDS = [...Object.keys(DOC_KINDS), ...CANVAS_KINDS] as string[] as [string, ...string[]];

/** What a section's value in `data` looks like, by section type (and by component for "custom"). Ids are any unique strings. */
export const SECTION_SHAPES: Record<string, string> = {
  text: "a string (line breaks kept)",
  list: "an array of strings, one per bullet",
  chips: "an array of short strings (tags)",
  notes: "an array of sticky notes: [{ id, text }]",
  fields: "an object keyed by the section's field ids: { <field id>: string }. A field with date \"one\" takes one day as YYYY-MM-DD; with date \"many\" it takes days joined by commas, every day of a range listed (\"2026-11-09,2026-11-10,2026-11-11\")",
  bars: "an array of rated items: [{ id, label, value }] with value 0–100",
  entries: "an array of named entries: [{ id, name, body }] (e.g. one per interviewee, one per task)",
  rowgroups: "an array of question groups: [{ id, title, letter?, rows: [{ id, label, kind: \"text\" | \"yesno\", answer: string, yes: boolean | null }] }]",
  image: "an image URL string (leave it out; people add photos in the app)",
  sketch: "{ idea: string, image?: string, strokes?: string[] } — idea is the sketch in a few words; strokes (SVG path data on a 300×200 panel) and image (an uploaded photo) are drawn in the app, so send only idea",
  gallery: "an array of photos: [{ id, url, caption }] (leave it out; people add photos in the app)",
  links: "an array of links: [{ id, url, title, note, embed?, image? }] — url is an https link (a Figma design, prototype or FigJam link plays live; any other link shows as a card); title and note are strings; embed is the iframe src of a pasted embed code (a published Claude artifact) and image a screenshot URL, both set in the app, so leave them out",
  "custom:journey": "{ stages: [{ id, name, actions: [{ id, text, emotion }], value, barriers, opportunities }] } — emotion is an integer from -2 (very negative) to 2 (very positive); value, barriers and opportunities are strings",
  "custom:blueprint": "{ stages: [{ id, name, evidence, customer, frontstage, backstage, support }], links?: [{ id, from: { stage, lane }, to: { stage, lane } }] } — stage fields are strings, empty when a lane has no step at that stage; a link draws a line from one step to another (stage is a stage id, lane is evidence | customer | frontstage | backstage | support)",
  "custom:affinity": "{ participants: [{ id, name, color }], notes: [{ id, text, type: \"obs\" | \"judgment\" | \"value\", participantId, groupId: string | null }], groups: [{ id, name, conclusion? }], conclusion? } — color is a hex like #fde68a",
  "custom:usability": "{ tasks: [{ id, name, success }], users: [{ id, name, profile }], results: { \"<task id>:<user id>\": { status: \"pass\" | \"partial\" | \"fail\" | \"na\" | null, note } } }",
  "custom:heuristic": "{ framework: \"weinschenk\" | \"nielsen\", product, evaluators: [{ id, name }], answers: {} } — answers are filled in the app; send them empty",
  "custom:timestudy": "an observation log ({ people, workdays, keyLabel, buckets, tools, schedule, rows, rounds }); create it from the app, it is not meant to be written from outside",
};

/** One kind as an assistant needs it: its sections, each with the shape its value takes. */
export function documentReference(kind: string) {
  const k = DOC_KINDS[kind];
  if (!k) return null;
  return {
    kind, name: k.name, description: k.description,
    sections: k.sections.map((s) => ({ ...s, value_shape: SECTION_SHAPES[s.type === "custom" ? `custom:${s.component}` : s.type] })),
  };
}
