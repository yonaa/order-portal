# Kalandra orders

Clickable demo (POC) of B2B order taking and order tracking for PT Kalandra Pangan Distribusi, a fictional food-service distributor. Demo data only: company, people, customers and orders are invented.

- Introduction: https://yonaa.github.io/order-portal/
- Demo: https://yonaa.github.io/order-portal/demo/
- Single self-contained page: `demo/index.html` (vanilla JS, no backend, data in localStorage)
- Source: `src/` (head + CSS, embedded fonts, data library, Indonesian dictionary, app); `./build.sh` concatenates it into `demo/index.html`
- Test: `node smoke.js` (jsdom integration smoke test; set the jsdom path at the top of the file); `node keys.js x` lists strings missing an Indonesian entry
- Prices exclude PPN: DPP = round(price × 11/12), PPN = round(DPP × 12%)
- English by default, Bahasa Indonesia toggle; dark and light; mobile layout below 700px

## Spacing

Comfort or Compact, in the same menu as the theme. Compact is the default with a mouse on a wide window; touch screens start on Comfort and phones always use it. Customer, applicant and vendor pages always use Comfort. Test: `node smoke-density.js`.
