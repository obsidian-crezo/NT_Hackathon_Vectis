# THE MARSHES REMEMBER — project brief

## Status and source

This brief is based on the team-provided Codex handoff PDF and the project direction supplied with it. The PDF is a consolidated reconstruction, not a verbatim full chat export; some messages, widgets, images, and attachments are absent. Historical claims, figures, dates, statistics, and proposed model parameters below are **UNVERIFIED, check before citing** unless a later source review records otherwise in [SOURCES.md](../SOURCES.md).

The repository is currently a documentation and design scaffold. There is no playable game or validated model yet.

## Project summary

THE MARSHES REMEMBER is a browser-based historical strategy game about the unfinished recovery of the Mesopotamian Marshes in southern Iraq. It should make a neglected environmental crisis understandable through seasonal choices, persistent consequences, a historical reveal, and a later restoration lab. The game must not invent evidence or imply that its model reproduces history.

## Historical premise and care

The project’s historical premise is that the Iraqi government deliberately drained much of the marshes during the 1990s, particularly following the 1991 uprisings. This was deliberate policy, not a water-management mistake. This historical statement is **UNVERIFIED, check before citing**. The handoff also says that restoration began after 2003 and that water scarcity, salinity, ecological degradation, and livelihood pressures persist; each part is **UNVERIFIED, check before citing**.

The handoff gives a historical extent estimate of 15,000–20,000 km² and says 750 km² remained in summer 2002. Both figures are **UNVERIFIED, check before citing**; their definitions, boundaries, dates, and sources need review.

It also reports figures from a January 2026 UN report: more than 170,000 people displaced since 2018, a decline of over 76% in buffalo herds, insufficient capacity at more than 86% of desalination plants, and more than 40% of residents primarily relying on fishing. All four are **UNVERIFIED, check before citing**. The report, population, area, time period, and meaning of each percentage must be checked before use.

The handoff describes a 2026 study linking upstream discharge to vegetation and vegetation loss to surface temperature. The paper, methods, and parameters are **UNVERIFIED, check before citing**. See the candidate links in [SOURCES.md](../SOURCES.md); a working link alone does not verify a claim.

## Player experience

Players begin in a fictional, unnamed country and region. They read seasonal reports, hear from fictional characters, make policy choices, and see consequences build over time. At the reveal, the game identifies Iraq and the Mesopotamian Marshes, separates documented history from the player’s counterfactual timeline, and lets the player compare their decisions with sourced events.

The player is not the real historical perpetrator and does not control the documented campaign of deliberate drainage. Fictional dialogue and scenario details must be labelled as fiction. Environmental events outside the player’s control should be shown as uncertain conditions, not moral judgments.

The handoff proposes chapters such as “The Abundant Land,” “Rising Pressure,” “The Disappearing Water,” “The Forgotten People,” “An Unfinished Recovery,” and “The Truth.” These are working titles, not final story requirements. Fictional character names in the handoff are also proposals and need team review.

## Decisions and state

Possible decisions include restoring channels and vegetation, supporting livelihoods, protecting minimum water flows, improving irrigation, investing in cooperation, and funding monitoring. Possible state variables include water, salinity, biodiversity or vegetation, livelihoods, community wellbeing, trust, funding, and regional cooperation. Their meanings, units, transition rules, and evidence must be documented before they are treated as scientific measures.

The handoff mentions an earlier toy prototype with starting values for funds, water, salt, biodiversity, trust, livelihoods, and cooperation. Those numbers were explicitly fictional and arbitrary. They are not historical observations, validated model inputs, or approved game balance values; do not carry them into the implementation without a clear placeholder label and team approval.

## Model direction

The proposed water balance is `V_next = V + inflow + precipitation - outflow - evaporation`. The proposed salinity definition is `C = salt mass / water volume`; evaporation removes water rather than salt. The proposed vegetation equation is `dN/dt = r*N*(1-N/K)`, with carrying capacity linked to habitat. These forms are **uncalibrated model assumptions**, not findings or validated predictions. Define units, rates, regional flows, and feedbacks before implementation.

The restoration lab may use Monte Carlo scenarios for uncertain rainfall and inflow. Strategies must use shared environmental scenarios and reproducible seeds when compared. Hypothetical outcomes must be labelled as model scenarios. See [METHODOLOGY.md](METHODOLOGY.md) for the planned approach and validation status.

## Design and technical constraints

- Browser game built with vanilla HTML, CSS, and JavaScript; no backend, build step, or installation is planned.
- Keep story content, simulation logic, and rendering in separate files.
- Provide seasonal report panels, a persistent state bar, decision cards, a map or canvas area, and a clear final reveal.
- Use a muted olive and charcoal palette, earthy tones, cinematic landscape imagery, and minimal interface chrome. Reference points include Papers, Please, Terra Nil, and Suzerain; do not copy their art, wording, or interface.
- Support keyboard use, visible focus, readable contrast, reduced motion, mobile layouts from 360 px, and touch targets of at least 44 px.
- Plan for Arabic translation and right-to-left layout.
- Do not frame the deliberate drainage as a neutral water-management error or make historical harm a reward condition.

## Scope and open work

The handoff proposes an 8–12 turn story, a short play session, a historical reveal, and a restoration lab. These are product-design proposals, not measured results or fixed requirements. The team still needs to choose the story, approve the fictional scenario, gather sources and observations, define the model, get stakeholder input, validate results, plan Arabic translation, and decide on offline and low-bandwidth support.
