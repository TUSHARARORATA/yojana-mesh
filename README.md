<div align="center">

# Yojana Mesh: the rules come to your answers

**A farmer's assistant that checks central and Karnataka farm schemes across two separate government-style scheme desks, without sending the farmer's answers to either one. Each desk publishes its rules with a SHA-256 fingerprint. The citizen's browser fetches them only after the farmer allows it, checks the fingerprint and decides eligibility with plain code, not with a model.**

Open Agentic Web Challenge · three agent websites on three origins · two-agent network · consent before every desk · 4 languages · 34 tests · official conformance check: PASS on all three sites

[**Live: Yojana Mitra**](https://yojana-mesh.web.app/) ·
[**Central desk**](https://yojana-mesh-central.web.app/) ·
[**Karnataka desk**](https://yojana-mesh-karnataka.web.app/) ·
[**Demo video (1:48)**](https://youtu.be/n4oNc607qFA) ·
[**Pitch deck (PDF)**](docs/YojanaMesh-Pitch.pdf) ·
[**How it works**](#5-how-it-works) ·
[**Try it locally**](#4-try-it)

<img src="docs/media/01-mitra-home.png" alt="Yojana Mitra home page: the rules come to your answers, your answers stay in this tab; answer form on the left, two scheme desks waiting for permission on the right" width="820">

</div>

---

## Contents

1. [The problem](#1-the-problem)
2. [What Yojana Mesh does](#2-what-yojana-mesh-does)
3. [See it](#3-see-it)
4. [Try it](#4-try-it)
5. [How it works](#5-how-it-works)
6. [The open format: Scheme Desk Kit](#6-the-open-format-scheme-desk-kit)
7. [Tests and conformance](#7-tests-and-conformance)
8. [Project layout](#8-project-layout)
9. [Honest limits and next steps](#9-honest-limits-and-next-steps)
10. [Credits](#10-credits)

---

## 1. The problem

Farm schemes in India are split across many departments and websites. A small farmer has to know which scheme exists, which office runs it, and whether they qualify, before anyone helps them apply. Money goes unclaimed because people never hear about it:

- **PMFME pays a 35% subsidy (up to ₹10 lakh) for a small food processing unit, yet Karnataka has sanctioned only 8,402 of the 1,72,707 loans sanctioned across India.** Source: [Lok Sabha unstarred question 3366, 12 March 2026](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU3366_1qUqQ5.pdf).
- **About 90% of PMFME beneficiaries are first-generation entrepreneurs and 44% are women**, exactly the people who don't hear about schemes. Source: [PIB, 11 July 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2283606).

An AI assistant could help, but the usual design is wrong for this: the farmer's land, income, caste category and family details get sent to every service the assistant talks to, and a model decides eligibility, which it can get wrong.

## 2. What Yojana Mesh does

Three agent websites, each on its own origin, built on the [Worldwide Agentic Web](https://github.com/cognizant-ai-labs/agentic-web) MVP spec:

| Site | Role |
|---|---|
| **[Yojana Mitra](https://yojana-mesh.web.app/)** (citizen assistant) | The farmer answers simple questions (form or chat, in English, Kannada, Hindi or Marathi). Mitra asks permission per desk, fetches each desk's published rules, verifies the SHA-256 fingerprint, and runs a deterministic rules engine **in the browser**. It shows what the farmer can apply for, the cash a year not yet claimed, why other schemes don't fit, and the one next question that would decide more. |
| **[Central Farm Schemes Desk](https://yojana-mesh-central.web.app/)** | Publishes 11 central schemes (PM-KISAN, KCC, PMFBY, PMFME, PM-KUSUM, …) as `schemes.json` in the open `yojana-desk/v1` format, pinned in its manifest. Its own assistant answers questions about documents and where to apply, and starts an application **in the desk's own window**. |
| **[Karnataka Raitha Schemes Desk](https://yojana-mesh-karnataka.web.app/)** | The same for 6 Karnataka schemes (Krishi Bhagya, Ganga Kalyana, Raitha Vidya Nidhi, …). A second, independent publisher. |

The point: **the rules travel to the answers; the answers never travel to the rules.** A desk learns only "someone asked about scheme X". Any other department can join by publishing a file in the same format.

## 3. See it

| Desks verified after the farmer allows each one | The result: what to apply for, and why |
|---|---|
| ![Both desks verified: 11 and 6 schemes, SHA-256 fingerprints shown](docs/media/02-mitra-desks-verified.png) | ![You may be missing at least ₹6,000 a year; you can apply for PM-KISAN, Kisan Credit Card and PM Kisan Maandhan](docs/media/03-mitra-results.png) |
| **The same in Kannada** | **Apply at the desk, in the desk's own window** |
| ![Results in Kannada, with desk names in Kannada](docs/media/04-mitra-results-kannada.png) | ![Central desk application form with PM-KISAN selected; the desk's rules SHA-256 shown beside it](docs/media/06-central-desk-apply.png) |

## 4. Try it

**Online:** open [yojana-mesh.web.app](https://yojana-mesh.web.app/), answer a few questions, press **Allow and read rules** on each desk, then **Check my schemes**. The answers and results work without any AI key.

To use the chat assistant, open **⚙ AI model settings** at the bottom of the page and add your own key (bring your own key: Otari, OpenRouter or Google AI Studio). The site never supplies or stores a key on a server.

**Locally** (Node 22 or newer, no npm packages needed):

```bash
git clone https://github.com/TUSHARARORATA/yojana-mesh.git
cd yojana-mesh
npm test        # builds dist/local and runs 34 tests
npm run serve   # Mitra http://localhost:8080, desks http://127.0.0.1:8081 and http://[::1]:8082
```

The three local sites use three different host names on purpose, so they are three separate browser origins, like the live sites.

## 5. How it works

```
 Farmer's browser (Yojana Mitra tab)                         Scheme desks (other origins)
 ┌───────────────────────────────────────────┐
 │ Answers form / chat  ──► answers stay here│
 │                                           │   consent card    ┌──────────────────────────┐
 │ check_schemes ──► "Allow this desk?" ─────┼──────────────────►│ agent-manifest.json      │
 │      ▲            (no answers sent)       │   GET public file │   scheme_rules.sha256    │
 │      │                                    │◄──────────────────│ schemes.json (yojana-desk/v1)
 │  verify SHA-256 ─► validate ─► rules engine (plain code)      └──────────────────────────┘
 │      │                                    │
 │  mitra_assistant ──► desk_liaison ────────┼── "documents for pmfme, in Kannada" ──► desk's agent
 │  (sees the chat)     (sees only the       │   (consent card first; no answers)     (its own network)
 │                       short request)      │
 │  "Apply at the desk" ─────────────────────┼──► desk opens its own window; the farmer types
 └───────────────────────────────────────────┘    name / mobile / village there, not in the chat
```

- **Two-agent network (spec §6).** `mitra_assistant` talks to the farmer and owns three site actions: `get_mitra_state` (which questions are answered, never the answers), `set_answers`, and `check_schemes`. `desk_liaison` is the only agent that may contact the desks. It cannot see the chat, so only a scheme id and a question ever leave.
- **Eligibility is code, not a model.** `check_schemes` returns `decided_by: "The rules engine in this browser… Not by a model."` The model only explains the result.
- **Fail closed.** A desk whose rules file doesn't match the fingerprint in its manifest, or isn't valid `yojana-desk/v1`, is refused and reported, and its schemes are left out.
- **Consent before contact.** Each desk is fetched only after the farmer allows it (the runtime's consent card in chat, or the Allow button on the page). Declining sends nothing.
- **Writes happen on the desk's own site.** `start_application` is an `irreversible` bridge action with `confirmsInWindow`: the desk opens its own window, the farmer types their details there, and the assistant only receives the demo acknowledgement number (`GOI-DEMO-…`, `KA-DEMO-…`), never the details.
- **Bring your own key.** The runtime sends the key only to the farmer's chosen model router. Desks run on the caller's model, with no key of their own.

## 6. The open format: Scheme Desk Kit

Any department can become a desk by publishing three things: a `schemes.json` in the `yojana-desk/v1` format, its SHA-256 in `agent-manifest.json` under `scheme_rules`, and CORS on those public files. The kit in [`src/kit/`](src/kit/) is what both sides use:

| File | What it does |
|---|---|
| [`questions.js`](src/kit/questions.js) | The shared question vocabulary (13 questions, 4 languages) that rules may refer to |
| [`desk-format.js`](src/kit/desk-format.js) | The `yojana-desk/v1` validator and SHA-256 helper |
| [`desk-client.js`](src/kit/desk-client.js) | Reads and verifies a desk the way a citizen's browser does |
| [`rules-engine.js`](src/kit/rules-engine.js) | The deterministic rules engine: eligible / maybe (names the missing answer) / not eligible (names the failed rule) |
| [`validate-desk.mjs`](src/kit/validate-desk.mjs) | Command line: check a file before publishing, or a live desk |

```bash
node src/kit/validate-desk.mjs path/to/schemes.json
node src/kit/validate-desk.mjs https://yojana-mesh-central.web.app/central_scheme_desk
```

Yojana Mitra can also add any desk by its network URL from the page ("Add a desk").

## 7. Tests and conformance

- **34 tests** (`npm test`): the rules engine on a reference farmer; the format validator and CLI; the desk client refusing a tampered file and a manifest with no fingerprint; Mitra fetching nothing before consent and nothing after a decline, sending no answers in any request, and sharing only answered question ids with the model; the desk's application book keeping only the last four mobile digits and returning no visitor details to the assistant; every action schema using only the runtime's allowed keywords; manifests pinning the exact bytes of each rules file.
- **Official conformance check** (`conformance/check_site.mjs` from the spec repository): **PASS** on all three sites, including P5 "the page asks before it contacts a partner", with two agents in Mitra's network.

## 8. Project layout

```
data/schemes/          17 schemes (11 central, 6 Karnataka), each with its official source and the date checked
src/kit/               Scheme Desk Kit: questions, format validator, desk client, rules engine, CLI
src/sites/mitra/       Yojana Mitra page, site actions, bridge, HOCON network template (two agents)
src/sites/desk/        One desk site, built twice (central, Karnataka): catalog, application window, HOCON
src/config.mjs         Origins, desk names (4 languages), themes
scripts/               build (local | prod), local server for three origins, deploy
vendor/agentify-website/  Agent runtime and network builder from the spec repository, unchanged (Apache-2.0)
tests/                 node:test suites
```

## 9. Honest limits and next steps

- **The desks are demos, not government services.** Every page says so. Applications are not sent anywhere; the acknowledgement numbers are demo numbers kept in the visitor's own browser.
- Scheme rules are simplified from the official guidelines (each scheme links to its source, checked 14 Dec 2026). A "can apply" means "worth applying", not a guarantee.
- Next: real departments publishing their own `yojana-desk/v1` files, signed rules (not just pinned hashes), more states, and voice input in Kannada.

## 10. Credits

- Agent runtime, network builder and templates: the `agentify-website` skill from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web), Apache License 2.0, included unchanged. See [NOTICE](NOTICE).
- Scheme data, rules engine and questions are adapted from my earlier project Yojane Mitra (December 2026).
- Everything else: MIT License, see [LICENSE](LICENSE).
