# Google Ads website tracking recovery

The public website stopped loading Google Ads and sending Purchase events in [the removal commit](https://github.com/jmole59/peakstateplaybook/commit/c3c57265f91b2eca87c533bb9cf8982686fe2172). The advertising consent notice and its settings control were removed, along with the associated privacy disclosure. Google Ads account and campaign settings are managed separately. The public booking status endpoint still uses the Athlete Hub and the existing Stripe payment flow.

## Archived implementation

- [Base tag and consent implementation](https://github.com/jmole59/peakstateplaybook/commit/55fbb7038228ae46d97fcf39895270e2bc24faf4). Tag `AW-18613521220` loaded on the production hostname only after the visitor selected Allow. The browser stored the choice under `psp-ad-measurement-v1`. Ad personalisation and enhanced conversions were disabled.
- [Camp Purchase implementation](https://github.com/jmole59/peakstateplaybook/commit/ed29c85c1d3a2784cbf0ef6f4121b507d1bf7fa6). The same-tab Stripe return checked the signed booking with the server. Only a live, verified paid booking could supply the amount and a stable, opaque transaction ID. A separate measurement page rechecked consent and sent `conversion` to `AW-18613521220/AjwtCK2Tk8UdEMSWz6tF` with the actual amount in AUD. The private athlete form and booking token were excluded from the measurement page. Same-browser deduplication and the stable transaction ID guarded against repeats.
- The alternate Purchase destination, `AW-18613521220/BV1KCNSZlsUdEMSWz6tF`, was never wired into this website. Circle G.A.M.E. Plan purchases and Stripe-hosted Film Room confirmations had no verified attribution handoff to this website. For a future instalment integration, use the first successful paid instalment for customer acquisition and exclude later instalments.

## Before re-enabling

1. Confirm the intended Google Ads conversion action, campaign goals and consent requirements. Choose a single Purchase destination.
2. Recover and review the archived changes against current code. Reapply the required parts in a review branch and update the privacy disclosure. Confirm whether the previous consent preference still applies or needs a fresh choice.
3. Test with a mocked Google endpoint or an isolated destination. Cover fresh, declined and withdrawn consent, paid and unpaid status, repeat page visits, real AUD values and omission of private data.
4. Inspect the tag with Tag Assistant. Use a genuine eligible purchase to verify receipt in the live account. Browser tracking can miss a purchase when the visitor closes Stripe before returning, switches devices or blocks the tag.
