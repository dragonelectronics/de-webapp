# Careers Closing Date

## 2026-10-06 — Auto-rolling deadline

Closing dates on `/careers` are no longer hardcoded. `getRollingClosingDate()` in `woonuxt_base/app/pages/careers.vue` rolls forward from `BASE_CLOSING_DATE` (30 Sep 2026) by `CLOSING_INTERVAL_DAYS` (16) whenever the date is today or in the past.

- Extends on the deadline day itself (`<= today`)
- Same date shown for all job listings
- No cron/CMS — computed on page load
