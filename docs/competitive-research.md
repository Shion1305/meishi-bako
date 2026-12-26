# What happens after the scan?

**Product decision** — Start with people who already have contacts in more than one place and regularly exchange cards at events. Give them a fast way to capture a meeting, correct a batch later and find the right person months afterward. A self-hosted deployment should still be useful without a vendor's identity network, enrichment feed or human transcription team.

This is desk research from public product and support pages, reviewed in December 2026. The links document advertised behavior. We have not tested paid accounts, benchmarked vendors or inferred missing features from silent documentation. See the [product plan](product-plan.md) for the open-source comparison.

## Ten commercial and adjacent products

| Product | Documented workflow | Implication for Meishi Bako |
| --- | --- | --- |
| [Sansan](https://jp.sansan.com/function/meishi/) | Combines automated and human transcription. Consolidates contacts, preserves earlier roles, notifies colleagues of changes and shows interaction history. | Compare the time to a **correct** contact, including human review. Keep dated affiliations and evidence for introductions. Do not use a vendor's assisted accuracy claim as a local OCR benchmark. |
| [Eight](https://materials.8card.net/product/online-meishi/) | People exchange digital cards via QR or links and receive updates when connections change their cards. | A standalone server cannot assume the other person participates. Support vCard QR exchange and show differences when a newer card arrives. |
| [Eight Team](https://materials.8card.net/eight-team/features/) | Members select personal cards to share. Shared fields, deduplication, CSV export and migration support turn a collection into a team resource. | Preview exactly what crosses the workspace boundary. Offer column mapping for people switching tools. |
| [myBridge](https://support.mybridge.com/hc/ja/articles/4406221725209) | Groups cards when two of name, email and mobile match, retaining the other cards. [Leaving a shared book](https://support.mybridge.com/hc/ja/articles/900004334143) leaves contributed cards there. | Show why a match was proposed. Test a namesake and shared address. Make the ownership of published copies clear before sharing. |
| [Wantedly People](https://help.wantedly.com/hc/ja/articles/360025061512) | The native app can capture up to ten cards in one shot. Its help page distinguishes web and native capture. | Start with a queue of separate shots. Test multi-card detection separately because a missed card or wrong back can cost more time than sequential capture. |
| [CamCard](https://www.camcard.com/index.php) | Batch scanning, tags, notes, search and reminders combine filing and follow-up. | Make an event tag reusable across a batch. Let users mark the next action without opening a CRM. |
| [Covve Scanner](https://covve.com/individual) | Users can dictate or type notes during capture. Its [team offer](https://covve.com/teams) includes offline event capture, badges and CRM field mapping. | Save brief context before OCR finishes. Test a poor venue connection and queue interruptions before investing in speech recognition. |
| [HubSpot mobile](https://knowledge.hubspot.com/import-and-export/import-contacts-on-the-hubspot-mobile-app) | Contacts can come from a device address book, a paper card or a QR code, then appear on desktop and mobile. | Normalize sources into one review flow. A person entered on the phone should be matchable against a later scan. |
| [Blinq](https://support.blinq.me/en/articles/76397-free-vs-premium-vs-pro-what-s-included) | Combines a digital identity, badge and QR scanning with tiered enrichment and export capabilities. | Keep contact and archive export in the core. Defer public identities and external enrichment until there is demand and a consent model. |
| [Dex](https://getdex.com/product-overview/) | A personal CRM brings notes, reminders and interactions together on a timeline. | Test whether the last conversation and a due date are more useful on the contact page than a generic generated summary. |

## Decisions this changes

1. **M1 — Capture context early.** Make notes and tags searchable on the first editable profile. Preserve the original spelling even when a normalized key matches. Add favorite and company views to support return visits.
2. **M2 — Separate collection from correction.** One optional event and date per batch, a per-card note and a count of items needing review. Allow users to skip a difficult item. Restore the queue after an interruption. Detect duplicates across sources before creating a person. Show which fields agree, and let the reviewer keep both.
3. **M3 — Treat migration as a product feature.** Pair vCard with CSV column mapping, a dry run, per-row errors and a reimport report. Export selected contacts in portable formats and include images, notes and source history in a full archive. Never silently imply that a CSV contains everything.
4. **M4–M5 — Make relationships explainable.** Show who met whom, when and in what context. Add a follow-up list. A team introduction must cite a visible meeting. Explain that an intentionally contributed copy can remain after the author leaves and verify that private notes never follow it.
5. **Defer until tested.** Multi-card segmentation, automatic external enrichment, voice capture, NFC, badge integrations and automated sales messages add distinct failure modes. Evaluate them independently after the capture and retrieval workflows are reliable.

## Validation before expanding scope

Run the same tasks on Meishi Bako and an incumbent the participant already uses. Recruit individual collectors, event staff and one team administrator. Use synthetic cards and consented test accounts. Publish denominators, devices, language, median and worst-case time. The thresholds below are proposed decisions, not results.

| Task | Failure to look for | Decision rule |
| --- | --- | --- |
| Capture 20 bilingual cards, including two backs, glare and two similar names. Interrupt the connection halfway through. | Missing images, switched backs, repeated records or lost notes. | Require explicit status for every card and zero silent loss. Compare total correction time with typing. Pilot segmentation only if taking photos dominates. |
| Import 100 CSV rows and 10 overlapping vCards, then repeat. Include quoted commas and Japanese names. | Incorrect field mapping, destructive merges or duplicated people. | Require a preview, explanations for all rejected rows and no extra people on an unchanged reimport. |
| Find “the person I met in Kyoto about packaging” after a job change. | Search loses the old company or returns an unsupported guess. | At least four of five participants find the right person and supporting note in under 30 seconds. |
| Publish work contact details, leave the team and restore the server to a clean host. | Private notes leak, revoked access works or images disappear. | Require zero private disclosure, preserved intended shares and a matching archive manifest. |
