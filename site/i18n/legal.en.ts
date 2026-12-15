import type { Dict } from "./types";

/**
 * The legal pages in English. Portuguese is the source (`legal.pt.ts`): the same keys and the same
 * section ids, so a link to an anchor works in both languages.
 */
export const legalEn: Dict["legal"] = {
  navTitle: "Legal",
  updated: "Last updated: 15 December 2026",
  onThisPage: "On this page",
  draftTitle: "Draft: do not publish as is",
  draftText:
    "This page still has fields to fill in, marked between double braces. While they are in the text, it does not serve as the service's legal document.",
  pages: {
    terms: {
      slug: "terms",
      navLabel: "Terms of service",
      title: "Terms of service",
      lede: "The conditions under which DomiOS is provided and used. Portuguese law.",
      sections: [
        {
          id: "quem",
          heading: "1. Who provides the service",
          paragraphs: [
            "DomiOS is provided by Virgílio Jorge José, tax number 287157172, registered at Rua dos Colégios, 121, 1.º esquerdo, 3770-221 Oliveira do Bairro, Portugal — hereafter “DomiOS” or “we”.",
            "Contact for service matters: apoio@domios.pt. For personal data, see the Privacy policy. For content removal requests, see the Content removal page.",
          ],
        },
        {
          id: "o-que-e",
          heading: "2. What DomiOS is, and what it is not",
          paragraphs: [
            "DomiOS organises a household's food: pantry, recipes, menus, meal plan, shopping list and comparison of prices observed in retail.",
            "DomiOS is not a retailer, sells nothing and is not associated with any supermarket chain. It provides no medical or nutrition services.",
          ],
        },
        {
          id: "conta",
          heading: "3. Account",
          paragraphs: [
            "An account is personal. Whoever creates it answers for what is done with it and for keeping the password secret.",
            "The service is not intended for anyone under 16. Whoever invites another person into their DomiOS household answers for having that person's permission.",
            "The details you give have to be true; an email address you do not control stops us answering you and stops you recovering access.",
          ],
        },
        {
          id: "uso",
          heading: "4. Acceptable use",
          paragraphs: ["In using DomiOS, you undertake not to:"],
          bullets: [
            "extract, copy or reproduce the catalog, the recipes or the prices by automated means, nor in substantial part;",
            "work around request limits, authentication or access control;",
            "upload unlawful content, third-party content you hold no right to, or other people's personal data without a basis;",
            "use the service to resell data commercially, or to build a competing product out of what is read here;",
            "put the service's availability for others at risk.",
          ],
        },
        {
          id: "conteudo",
          heading: "5. Your content",
          paragraphs: [
            "What you create in DomiOS — your recipes, photographs, notes, lists — stays yours. You give us only a non-exclusive, revocable licence to store it and show it inside the service, to provide the service to you and to the people of your DomiOS household.",
            "That licence ends when you delete the content or the account, with the backup delay stated in the Privacy policy.",
            "We do not use your content to train artificial-intelligence models.",
          ],
        },
        {
          id: "terceiros",
          heading: "6. Trade marks, third-party content and non-affiliation",
          paragraphs: [
            "The names and marks of retail chains, manufacturers and products belong to their holders, and are used only to identify the article or the store being spoken of. DomiOS and each of those brands are independent, and none of them sponsors or endorses DomiOS.",
            "Some of the application's recipes were adapted from public sources, with the source shown on each one. The method is written by DomiOS; the recipe's attribution stays in sight.",
            "If you hold rights over content that appears in DomiOS, the Content removal page says how to ask for it to be taken down, and we answer.",
          ],
        },
        {
          id: "precos",
          heading: "7. Prices and nutrition information",
          paragraphs: [
            "Prices shown are indicative, collected on an earlier date, and may not match the price in the store or at the till. Totals, savings and comparisons may include estimates, and unit prices are computed by us from the package.",
            "Nutrition information comes from third-party sources or from the package and may contain errors. Nothing in DomiOS replaces the product's label.",
            "DomiOS does not guarantee that a price, a promotion or a nutrition value is correct or current, and is not liable for purchase decisions taken on them.",
          ],
        },
        {
          id: "saude",
          heading: "8. Allergies, intolerances and health",
          paragraphs: [
            "DomiOS's allergen warnings and nutrition figures are an aid and can fail — through a misclassified ingredient, an adapted recipe or a label that changed.",
            "Anyone with an allergy or intolerance must always check the product's label. DomiOS replaces neither medical nor nutrition advice, and must not be used to decide about a health condition.",
          ],
        },
        {
          id: "nivel-de-servico",
          heading: "9. Service level",
          paragraphs: [
            "DomiOS is provided as it stands, with no guarantee of availability, of data completeness or of an answer within a set time. It is a free service, and it may be interrupted, changed or shut down.",
            "We will give as much notice as is possible before shutting the service down or deleting data, and we will then hand a copy of your data to anyone who asks for it.",
            "This clause describes the service. It does not limit rights the law gives you that cannot be waived.",
          ],
        },
        {
          id: "responsabilidade",
          heading: "10. Liability",
          paragraphs: [
            "We are liable for damage caused wilfully or by gross negligence, and for whatever the law does not allow to be excluded, including consumer rights and damage to life, bodily integrity and health.",
            "Beyond that, and so far as the law allows, we are not liable for lost profits, for loss of data you could have avoided with a copy of your own, or for indirect damage resulting from the use of a price, a recipe or a nutrition value shown in the service.",
          ],
        },
        {
          id: "suspensao",
          heading: "11. Suspension and termination",
          paragraphs: [
            "You may ask for your account to be deleted at any time, by writing to privacidade@domios.pt. We delete it within one month at most, and confirm by email.",
            "We may suspend or close an account that uses the service against section 4, or where the law requires it, giving notice by email unless that is impossible.",
          ],
        },
        {
          id: "alteracoes",
          heading: "12. Changes to these terms",
          paragraphs: [
            "We may change these terms. Material changes are announced by email or in the application at least 15 days ahead, and the date of the last update stays at the top of this page.",
            "If you do not agree with a change, you may delete your account before it takes effect.",
          ],
        },
        {
          id: "lei",
          heading: "13. Governing law and disputes",
          paragraphs: [
            "Portuguese law applies. As a consumer, you keep the right to go to the courts of your own domicile and to the alternative consumer dispute resolution bodies competent in Portugal.",
            "Nothing in these terms sets aside mandatory consumer rights.",
          ],
        },
      ],
    },
    privacy: {
      slug: "privacy",
      navLabel: "Privacy policy",
      title: "Privacy policy",
      lede: "What data we process, on what basis, for how long, and who else touches it.",
      sections: [
        {
          id: "responsavel",
          heading: "1. Controller",
          paragraphs: [
            "The controller for the personal data processed in DomiOS is Virgílio Jorge José, tax number 287157172, registered at Rua dos Colégios, 121, 1.º esquerdo, 3770-221 Oliveira do Bairro, Portugal.",
            "Contact for data protection matters: privacidade@domios.pt. It is the single address for these requests, and the controller reads it.",
            "No data protection officer is appointed, as none is legally required at this scale of processing.",
          ],
        },
        {
          id: "dados",
          heading: "2. What data we process",
          bullets: [
            "Account: email address, hashed password, language, profile picture if you send one, creation and last-access dates.",
            "Household: household name, members, invitations sent, each member's role.",
            "Household members: the name or nickname you choose and, if you give them, portion details, food preferences, allergies and intolerances.",
            "Food: pantry, recorded purchases, waste, saved and authored recipes, menus, meal plans and shopping lists.",
            "Prices: the prices you record on your purchases, tied to the store and the date.",
            "Technical: API access logs, IP address, date and time, browser agent, and error logs. They serve security and diagnosis.",
            "Access requests: the name, email and message you write in the access request form.",
          ],
        },
        {
          id: "finalidades",
          heading: "3. Purposes and legal basis",
          bullets: [
            "Providing the service (account, household, pantry, recipes, plan, lists, prices): performance of the contract, Article 6(1)(b) GDPR.",
            "Service emails (email confirmation, password recovery, invitations, change notices): performance of the contract.",
            "Allergies, intolerances and health-related food preferences: explicit, separate consent, Article 9(2)(a).",
            "Security, abuse prevention and request limits: legitimate interests, Article 6(1)(f).",
            "Compliance with legal obligations, including answering data subjects and authorities: Article 6(1)(c).",
          ],
        },
        {
          id: "saude",
          heading: "4. Allergies and food preferences",
          paragraphs: [
            "The allergies, intolerances and food preferences you state are data concerning health. They are therefore processed only with your explicit consent, asked separately and never bundled into accepting the terms.",
            "That consent is free: without it DomiOS works, and simply does not warn about allergens or adapt suggestions. You may withdraw it at any time in the member's preferences, and the data is deleted then and the warnings stop. Withdrawal does not affect processing done before it.",
          ],
        },
        {
          id: "destinatarios",
          heading: "5. Who else touches the data",
          paragraphs: ["We do not sell personal data and do not use it for advertising. The processors are these, one by one:"],
          bullets: [
            "Resend (transactional email delivery): receives the recipient's email address and the message content. Used for email confirmation, password recovery and invitations.",
            "Vercel (web application hosting and delivery): handles IP addresses and request metadata for the site, and serves the application's files. It does not receive your household's data, which travels over a different connection.",
            "Server and database hosting: there is no provider. They run on the controller's own equipment, in Portugal, and the encrypted backups stay on that same equipment.",
            "Cloudflare (traffic delivery and protection): processes IP addresses and request metadata; it stores no authenticated responses.",
          ],
        },
        {
          id: "transferencias",
          heading: "6. Transfers outside the European Economic Area",
          paragraphs: [
            "The service's data is stored in the European Union. Some of the processors above are companies established outside the European Economic Area and may process data from third countries; in those cases the transfer rests on the European Commission's standard contractual clauses and, where applicable, on the Data Privacy Framework.",
            "The details of each transfer can be requested at privacidade@domios.pt.",
          ],
        },
        {
          id: "conservacao",
          heading: "7. How long we keep it",
          bullets: [
            "Account and household data: while the account exists.",
            "After deleting the account: removed from production systems at once, and from backups within 90 days.",
            "Technical access and error logs: 12 months.",
            "Service access requests: 24 months, or less if the request is refused and nothing is left to clarify.",
            "Allergy and preference data: deleted as soon as you withdraw consent, without waiting for the account.",
          ],
        },
        {
          id: "direitos",
          heading: "8. Your rights",
          paragraphs: [
            "You have the right of access, rectification, erasure, restriction of processing, portability and objection, and the right to withdraw consent where the processing rests on it.",
            "To exercise any of these, write to privacidade@domios.pt. We answer within one month, extendable by two months for complex requests, in which case we tell you.",
            "Account deletion and a copy of your data are asked for at the same address and handled within the same time limits. There is not yet a button in the app to do either by yourself.",
          ],
        },
        {
          id: "reclamacao",
          heading: "9. Complaints",
          paragraphs: [
            "If you consider that the processing of your data infringes the GDPR, you may complain to the Portuguese data protection authority (CNPD), at www.cnpd.pt, without prejudice to going to court.",
          ],
        },
        {
          id: "seguranca",
          heading: "10. Security and data breaches",
          paragraphs: [
            "Data is transmitted over an encrypted channel and stored on servers under our responsibility, with passwords kept only as a cryptographic hash and backups encrypted.",
            "In the event of a personal data breach involving risk, we notify the CNPD within 72 hours and inform the data subjects affected where the risk is high.",
          ],
        },
        {
          id: "automatizadas",
          heading: "11. Automated decisions",
          paragraphs: [
            "DomiOS suggests meals, purchases and moments to buy, based on your data. They are suggestions: they produce no legal effects and do not affect your rights, and no decision about you is ever taken solely by automated means within the meaning of Article 22 GDPR.",
          ],
        },
        {
          id: "menores",
          heading: "12. Children",
          paragraphs: [
            "The service is not intended for anyone under 16, and we do not ask for age. If you learn that someone under 16 has created an account, write to privacidade@domios.pt and the account is deleted.",
          ],
        },
        {
          id: "alteracoes",
          heading: "13. Changes to this policy",
          paragraphs: [
            "This policy may change. The date of the last update is at the top, and material changes are announced by email or in the application before they take effect.",
          ],
        },
      ],
    },
    cookies: {
      slug: "cookies",
      navLabel: "Cookies",
      title: "Cookie policy",
      lede: "What DomiOS stores on your device, and why there is no banner asking for consent.",
      sections: [
        {
          id: "resumo",
          heading: "1. In short",
          paragraphs: [
            "DomiOS uses no advertising cookies, has no analytics and loads no third-party trackers. What it stores in your browser is strictly what the service needs to work, and so the law requires no prior consent to store it.",
            "There is no cookie banner because there is nothing to consent to. If we ever add analytics, it will only be switched on after you allow it, and this page will say so.",
          ],
        },
        {
          id: "lista",
          heading: "2. What is stored",
          bullets: [
            "Session: the access and refresh tokens, to keep you signed in between pages. Stored in the browser's local storage, deleted when you sign out.",
            "Language: the language you chose, so the app opens in it. Kept until you change it.",
            "Screen preferences: the last list opened, filters and collapsed sections. Local conveniences that never leave your browser.",
            "Traffic protection: Cloudflare may store a technical identifier to tell legitimate traffic from abuse.",
          ],
        },
        {
          id: "terceiros",
          heading: "3. Third parties",
          paragraphs: [
            "The public site and the application include no social buttons, embedded videos, third-party maps or fonts loaded from elsewhere: the fonts are served by the domain itself. No third party learns of your visit that way.",
          ],
        },
        {
          id: "apagar",
          heading: "4. How to delete it",
          paragraphs: [
            "Signing out deletes the session data. Clearing the site's data in your browser deletes everything above, the language and screen preferences included; the service keeps working and simply forgets those choices.",
          ],
        },
      ],
    },
    removal: {
      slug: "content-removal",
      navLabel: "Content removal",
      title: "Content removal",
      lede: "How to ask for an image, a text, a price or a mark to be taken down. We always answer.",
      sections: [
        {
          id: "quem",
          heading: "1. Who this page is for",
          paragraphs: [
            "For anyone holding rights over content that appears in DomiOS, or representing such a holder: a retail chain, a manufacturer, a recipe author, a photographer.",
            "If your request is about your own personal data, the route is a different one and it is in the Privacy policy. If it is about an error in a price or a product, write to apoio@domios.pt; we correct it with no need for a formal request.",
          ],
        },
        {
          id: "como",
          heading: "2. How to ask",
          paragraphs: ["Write to apoio@domios.pt and include:"],
          bullets: [
            "the address, the article or recipe name, or the image in question, so that we can identify it beyond doubt;",
            "the capacity in which you act, and the right you invoke;",
            "a contact for our answer.",
          ],
        },
        {
          id: "prazos",
          heading: "3. What happens, and how fast",
          bullets: [
            "We acknowledge receipt within 3 working days.",
            "We decide and answer within 15 working days of the complete request.",
            "Where the request identifies the content clearly, we take it down when we acknowledge receipt, before discussing the merits. We would rather take down first and talk after.",
            "Where the content was sent in by a user, we tell them of the removal and its grounds, without giving them your contact details.",
          ],
        },
        {
          id: "resultado",
          heading: "4. What a removal means",
          paragraphs: [
            "The content stops being shown in the service. Where the removal is of an image or a text, the article or recipe may remain without it: a product name and a price are factual information.",
            "We keep a record of the request and the decision, as proof and so as not to reintroduce the same content. That record contains what you write to us.",
          ],
        },
        {
          id: "contra",
          heading: "5. If you disagree with the decision",
          paragraphs: [
            "You may reply to the same email with new grounds, which we reconsider. If we still disagree, nothing we do here prejudices going to court.",
          ],
        },
      ],
    },
    about: {
      slug: "about",
      navLabel: "About DomiOS",
      title: "About DomiOS",
      lede: "Where it came from, what state it is in, and what you can expect of it.",
      sections: [
        {
          id: "origem",
          heading: "How it started",
          paragraphs: [
            "DomiOS started as a tool I made for my own household: knowing what was in the pantry, what we were going to cook and what the week cost. It is open to whoever wants to use it, as it stands, with no guarantee of availability and no commitment to answer within a set time.",
            "Saying this gives context; it does not limit liability. From the moment there are accounts belonging to people outside my household, there are controller's duties, and they are in the Privacy policy and the Terms of service, not here.",
          ],
        },
        {
          id: "dados",
          heading: "Where the data is",
          paragraphs: [
            "Data is processed and stored on infrastructure under my responsibility, in the European Union, with the exceptions named one by one in the Privacy policy — email delivery, hosting and backups.",
          ],
        },
        {
          id: "precos",
          heading: "The numbers you see",
          paragraphs: [
            "Prices are indicative, collected on an earlier date, and may be out of date or differ at the till. Totals and savings may include estimates. Nutrition values come from third-party sources and from the package, and nothing in DomiOS replaces the product's label or medical or nutrition advice.",
          ],
        },
        {
          id: "marcas",
          heading: "Trade marks and third-party content",
          paragraphs: [
            "Marks, names and images belong to their holders, and DomiOS is independent of every retail chain it names. To ask for content to be removed, the Content removal page says how, and requests are received at apoio@domios.pt.",
          ],
        },
      ],
    },
  },
};
