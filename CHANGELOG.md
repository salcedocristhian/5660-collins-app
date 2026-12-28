# Changelog

## December 28, 2026 — Progress simplified to three views; Stairs view added
- Progress now has three options: Hallway Remediation, Storm Drains and Stair Pressurization. The 3D model fills the screen. One toolbar sits over the model (Tour, Floor, Details); every other menu is folded into Details. The "Your hallway" link moved into Details.
- Hallway Remediation: one Tour button. It opens with what changed and then plays the Rev 10 story on the resident's floor. Scheduled / Accomplished is a switch inside Details.
- Stair Pressurization (new, same 3D model, `assets/stairs.js`, loaded only when opened): Stairs 1, 2 and 3 built with real flights and landings from the riser counts on sheet A1.1 (Relats, signed Dec 10, 2026). Two layers: Pressurization (Stairs 2 and 3, supply fans, relief, corridor exhaust; sheets M-1.0 to M-5.0 signed Dec 23, 2026) and Guardrail infill (permit BC2628393, status read from `data/permits.json`). Six-scene tour of 75 seconds with play, previous, next, replay, scrub and speed. Everything is labelled as design illustration.
- Engineering data is in `data/stairs-v1.json` (sources, revisions, confidence, open items). Floor heights are normalised to the model; fan, duct and damper positions are schematic and say so. No photographs, PDFs or downloads in 3D.
- Flags: `reconstruction.html?focus=0` restores the previous layout; `?stairs=0` turns the Stairs view off. If the Stairs module or its data fail to load, the hallway model keeps working.
- Public copy: the Stairs data names the engineering firm, sheet and date only. Engineer names, licence numbers and the internal list of open engineering questions are kept out of the site.
- Desktop: the floor card in Hallway Remediation now opens as a one-line chip, as on phones.
- Not changed: Storm Drains content, the Permits tab text for stair pressurization (still dated Dec 11), Schedule, Budget.

## December 28, 2026 — Guided tour of the Hallway Environmental Record, Rev 10
- Guided tour rebuilt as a seven-scene story of about 90 seconds on the existing 3D model: overview, what Coastal found, one floor, its evidence, the work SERVPRO reported, clearance, what is next. Every figure, floor list and checklist is computed from the data. "What's changed" is unchanged. New "My floor" tour (about 50 seconds) for the resident's floor.
- Accomplished view, on the chosen floor: wood tone where carpet removal is reported, a white veil where containment is reported, three boxes where air scrubbers are reported in place. Shown only where a report says so; the position inside the hallway is schematic and the legend says it.
- Floors with elevated samples, and later the floors with a clearance result, stay lit while the rest of the building fades.
- Floor cards and the tour link to the record: "View supporting evidence · Rev 10, pages X–Y". The last scene lists the report revisions. No photographs were added to the model; they remain in Your hallway.
- Data: `data/hallway-report.json` now holds the Rev 10 page range of each floor and the revision list. `data/hallway-progress.json` adds the first half reported complete on floors 2 and 3 and the cleaning closeout of floor 5 (SERVPRO reports dated December 23, received December 25). `scripts/build_project_state.py` carries them into the model. For Rev 11: edit those two files and run the two scripts.
- Dates in the Accomplished view follow the language (Spanish: "28 dic. 2026").
- Service worker cache name refreshed.

## December 25, 2026 — Scheduled vs Accomplished on the building model
- Bilingual Christmas intro and December 24 field update. VTS closeout and handrail approval are reported by the project team, pending municipal documentation.
- The existing 3D model in Progress now has two views: **Scheduled** and **Accomplished**. No new page; the trial page `hallways-3d.html` is removed.
- Scheduled: the rolling containment plan is now MTD's working schedule. Each floor is its own work front; a set number of floors is open at once (3 today; 4 or 5 selectable as "pending Fire Marshal") and the next floor up starts when one is released. On each floor: containment on wing A with the 3-ft clear path, remediation, Coastal clearance and City wall inspection, reconstruction, then the containment moves to wing B. Sprinklers, alarm and smoke doors follow on released floors, one floor per week each. Remediation durations are prorated from SERVPRO's reports (about one floor per day per work front); reconstruction durations are planning assumptions. Shown in weeks from the start, with no calendar dates.
- The November pilot film is retired from the model. Texts that named AirMD for the planned verification now name Coastal; permit BC2628687 reads as issued November 6; "Wing B · East" reads "Wing B · South".
- Accomplished: the environmental twin layer, brought to December 25 from MTD's Hallway Water Damage Baseline Rev 9 (documents through December 23). Two new statuses: "Reported by contractor · Coastal confirmation pending" (floors 20, 19, 17, 7, 6) and "Temporary clearance (Coastal)" (floors 2 and 3, West and South; North pending). Floors 4 and 5 in progress. New first stage "Emergency cleaning" for the seven floors cleaned December 15 and 16.
- "Scheduled vs accomplished" tab and floor card: per stage, the scheduled weeks next to what is documented, with its date. The floor card links to "Your hallway" for laboratory results, photographs and the report.
- Data: `scripts/build_project_state.py` has the December 25 snapshot; `data/project-state.json` regenerated.
- The model opens on Accomplished and, when a floor is chosen, on that floor. On a phone the floor text is a one-line chip that opens on tap, so it no longer covers the model.
- Scheduled vs accomplished strip (two lines by stage) above the per-stage table.
- Head start: the working schedule no longer starts floors 2, 3 and 4 from zero. Steps already documented as done (work inside containment on floors 2 and 3, Coastal's West and South result, containment on floor 4) take no time. Edit `HEAD` in `reconstruction.html` when the status changes.
- One source: the current snapshot of the model is derived from `data/hallway-progress.json`, the file "Your hallway" and the Schedule read. After a new report: edit that file, run `scripts/build_project_state.py` and `scripts/sync_hallway_status.py`.
- Spanish for the floor texts of the Accomplished view. Scenario and "Floors at a time" are folded under "Schedule options".
- `scripts/sync_hallway_status.py`: a floor with a written summary keeps its card status line; the script checks that the card detail equals the summary. `--check` passes.
- Floor 4 text now follows SERVPRO's December 21 report as recorded in Rev 9 (containment installed, about 70% of the carpet removed, subfloor cleaned, treated and encapsulated). Floor 5 notes that it has no containment yet.
- Schedule tab: the floor cards no longer show the calendar windows of the December 10 plan. Each floor shows its weeks in MTD's working schedule ("weeks 6–9 from the start · dates not confirmed"), written by `scripts/sync_hallway_status.py` from `scheduleWeeks` in `data/hallway-progress.json`. Floors not started read "Not started · waits its turn" and have a summary.
- Permit Center: hallway permit BC2628687 next step updated (Coastal inspection of December 21, temporary clearance on floors 2 and 3 West and South, contractor-reported closeouts, Coastal written clearance and City wall inspection before any wall is closed). No permit status changed.
- Service worker cache name refreshed.

## December 19, 2026 — Content brought up to date (preview, not published)
- Updates: new dated status "Hallways · seven hallways cleaned; follow-up air tests requested" (English / Spanish), from Coastal's December 14 final report and SERVPRO's December 15, 16 and 18 reports. The December 10 notice stays in the list as history. Not a Board-approved resident notice; no push sent.
- Schedule: "Why the sequence changed", the resident notice and the per-floor cards now reflect the cleaning reported on Floors 20, 19, 17, 7, 6, 5 and 3, the follow-up tests SERVPRO requested from Coastal for December 21 (not confirmed), the December 21 start on Floors 4 and 5, and no cleaning report for the Penthouse. Floors not started keep their December 10 planning windows, labeled as planning estimates. A floor can show `windowText` in place of a date range.
- Knowledge base and project summary: the hallway answers no longer cite the preliminary "50 of 57" summary; they cite the final report (9 of 60 air samples above Coastal's reference level, on 8 floors).
- Permit Center: hallway permit next step updated. Permit Center and Budget long texts now have Spanish.
- Contact: the manager's name is removed; the card reads "Management Office".
- First visit: the app asks "Which floor do you live on?" instead of assuming Floor 19. Nothing is stored until the resident chooses.
- Each tab shows "Updated: <date>" under its title, read from the data that tab displays.
- Your hallway: the Coastal report button reads its address from `report.coastalUrl` in `data/hallway-report.json` (for example a shared Google Drive link). With no address and no local PDF the button is hidden. The address now points to the copy of Coastal's final report on Google Drive (58 MB, same file), so the PDF is no longer part of the app package. The MTD report button and the report card in the 3D twin now open "Hallway Water Damage Baseline (DRAFT) v3" (49 sheets, 10 MB) from Google Drive through `report.mtdUrl`; the earlier Hallway Environmental Record PDF is no longer packaged. The cleaned floors show that the follow-up air test was requested for December 21 and is not confirmed.
- Stair pressurization and smoke control: status updated across Updates, Permit Center, Schedule, the knowledge base and the 3D twin. Relats Engineering sent preliminary mechanical and electrical drawings on December 11 (15 sheets, progress submission, still in development); HDC sent preliminary architectural door drawings on December 13. No permit filed.
- 3D twin (December 18 snapshot): the follow-up air test on the cleaned floors reads as requested for December 21, not confirmed by Coastal.
- Updates: new notice "Floors 4 and 5 · hallway work starts Monday, December 21" (English / Spanish), from SERVPRO's December 18 update and scope 26-0698. It is now the featured notice. The home list keeps one notice per project; an optional `listKey` on a notice lets a second notice of the same project show (used so the December 19 cleaning notice stays visible). Informational; Building Management's own notice to those floors is still required.
- Budget, Finance Committee requests (Evelyn D'An, October 30 and November 21): every assessment project now has its own line with its approved budget, including Expansion Joints, Concrete Restoration Garage, Waterproofing Membrane Planters, Concrete Coating and Driveway (lines 06–10; Mold Remediation is 11). Headers show the approved budget only. Elevator Shoring and Dewatering say how far the tracker's scope estimate is above the approved budget and that funding the difference is pending a Board decision. 2028 Exterior Restoration shows the approved $1,057,563 and no longer uses the $1,294,583 tracker figure. HVAC is labeled Central HVAC. The Contingency Reserve card adds what HOA Books records against the contingency account (2382.13, $257,619.28 through November 17, 2026) and the reserve remaining after those expenses ($874,419.72). English / Spanish.
- One place to edit hallway status by floor: `data/hallway-progress.json` now also holds the follow-up test request, containment status and notes. `scripts/sync_hallway_status.py` rewrites the Schedule floor cards and their embedded copy from it and checks `data/hallway-report.json` for matching dates; `--check` verifies without writing.
- Navigation: four items (Updates, Progress, Schedule, More). More opens Permits, Budget and Contact. The original tabs, their addresses (`#permits`, `#contact`) and the Budget page are unchanged underneath.
- 3D model: choosing a floor moves the camera to that floor in the building view (not during a tour or playback).
- Your hallway: a video player appears above the timeline when `assets/video/hallways.mp4` exists or `report.videoUrl` is set in `data/hallway-report.json`. No video is packaged yet.
- The first-visit floor question closes when a floor is chosen anywhere in the app.
- Service worker cache name and shared asset versions refreshed.

## December 18, 2026 — Hallway progress page, motion layer and offline 3D (preview, not published)
- Add `hallway-progress.html` (English / Spanish) and `data/hallway-progress.json`: five-step status for each of the 20 floors, from Coastal's December 14 report and SERVPRO's December 15–16 cleaning reports. Cleaned is shown as distinct from cleared. No photographs.
- Add a shared motion layer (`assets/motion.css`, `assets/motion.js`): soft page transitions and scroll reveals on every page, disabled when the device asks for reduced motion and in print.
- Serve three.js r128 and OrbitControls from `assets/vendor/` so the reconstruction and stormwater 3D pages no longer depend on a CDN.
- Link the new page from the Progress screen and from the Coastal page. Refresh the service worker cache name and asset list.
- Add a consistency layer (`assets/unify.css`, `assets/shell.js`): the same brand row and six-tab bottom bar on the Coastal, Permit Center, Floor 2 pilot and Hallway progress pages; 44 px touch targets on tabs, filters and search fields; permit rows show their status under the title instead of in a narrow column; the long lead card on Updates collapses to five lines with Read more.
- Add a December 18 snapshot to `scripts/build_project_state.py` and regenerate `data/project-state.json`: the existing 3D twin now shows the seven floors where SERVPRO reported the interim hallway cleaning (Dec 15 and 16) as in progress, with the follow-up air test pending, and lists the change under "What's changed today?". No floor is shown as cleared.
- Permit Center: Spanish labels with an EN / ES switch. Permit numbers and dates come from the same data.
- Home: the permits summary bar and count animate when the Permits tab opens; the 3D frame shows a soft placeholder while it loads. Larger touch targets in the 3D viewers. The Resident Project Line page gains a link to the app.
- Budget (preview, pending Board confirmation): Contingency Reserve set to $1,132,039.00 so the ten itemized project budgets ($6,367,961.00) plus the reserve equal $7,500,000.00; the "Breakdown Pending" line and the $224 reconciliation note are removed. Tracker groups now show the approved budget next to the tracker scope estimate: Elevator Shoring and Structural Repairs (was SIRS) $230,600, Dewatering $372,000, 2028 Exterior Restoration $1,057,563. The contingency card shows approved budget, amount assigned to Mold Remediation and amount not assigned. Tracked expenses, the HOA ledger and paid amounts are unchanged.
- Budget: Spanish labels with an EN / ES switch (headings, tabs, project names and status labels; vendor names, account codes and long notes stay as recorded).
- Coastal findings panel: the local "View original evidence" file picker is replaced by a link to the MTD Hallway Environmental Record (PDF, 56 sheets, draft of December 18, 2026), stored at `documents/hallway/`. Page references now read "Coastal p." with the printed page number. The report includes Coastal photographs; posting it publicly was the project manager's decision.
- Hallway report page (`coastal.html`) redesigned as a web version of the MTD Hallway Environmental Record: summary, report sections (findings, Coastal protocol and clearance criteria, work reported, protocol against records), status of the 20 floors, and a section per floor with the plan, air samples, climate, other samples, Coastal photographs, the SERVPRO cleaning record with its photographs and the planned work for floors 4 and 5. English / Spanish. Download buttons for the MTD report and for Coastal's original report (`documents/hallway/`). Data in `data/hallway-report.json`, images in `assets/report/`.
- Schedule: new "This week in the hallways" block (week of December 21, counts, five-step line for the selected floor, links to the report and to progress by floor), drawn from `data/hallway-progress.json`.
- "Your hallway" (`coastal.html`) reorganized for residents: choose your floor (remembered, shared with the Progress tab), a five-step line that advances to the floor's stage, one status sentence, four plain answers (what Coastal found, what has been done, what comes next, what changes for you), the building as 20 tappable floors, floor details collapsed (plan, air results, photographs, SERVPRO record, planned work), and the full report with both downloads under "For the Board and professionals". `hallway-progress.html` now forwards to this page.
- "Your hallway": floor story timeline (dates from Coastal and SERVPRO records; later steps shown with no date), building rings (floors cleaned, floors starting work, air tests received) and a link that opens the 3D model on the matching typical floor plan.
- Fixes from the phone review: section arrows aligned to the right edge; Schedule week shown as five days in one row; the step after the current one is marked "next" instead of bold; tour buttons use drawn icons instead of emoji; the tour card can grow to half of the model on phones.
- Environmental twin on phones: the tour card is compact by default (title, status, two lines) with a "More" button, so the model stays visible. Voice narration removed from the twin.
- Progress: the 3D frame now reports the height of its content, which removes the blank area that grew under the model; the page-level expand button that floated in that area is hidden (the model keeps its own full-screen button).
- Progress on phones: the three buttons above the model fit on one row (short labels, full names kept for screen readers); the planning simulator is collapsed by default under "Planning simulator · Tentative scenario. Not work performed."
- Progress: the hallway card names the resident's floor and its current status (from `data/hallway-progress.json`) and opens that floor. On phones, the long dimension labels of the 3D model (which were cut off at the edge) are hidden; floor numbers stay.
- Schedule made shorter without changing any text or date: the long explanation and the planning note fold to a few lines with a button; the three phase notes of the floor card open on request; each project in the building schedule shows two lines and opens on tap; empty schedule bars are thinner.
- Motion: slide between pages (browsers with cross-document view transitions; others load as before).
- Not changed: resident notices, KB, schedule, permit records, HOA ledger and push configuration.

## November 30, 2026 — Corridor sequencing and flooring decision
- Align the home update, resident notices, floor selector, planning schedule, permit detail, FAQ and offline fallback with the reported Floor 2 pilot and the planned advancement of carpet removal during Air MD reporting windows.
- Explain that remediation timing and final flooring installation are separate. The approximately 17-week remediation plan is a projection; final flooring selection/order and installation date remain unconfirmed.
- Mark old carpet dates as historical, keep floor-specific clearance and inspection results unverified, and preserve Management review status and the 3D model. The Progress screen labels the original film's dates as an earlier planning scenario.
- Refresh the service worker cache and bilingual resident feed; no push notification is sent.

## November 13, 2026 — Hallway Side A containment, RMD planning and weekend Fire Watch
- Update resident Updates / Latest with the Nov 13 field observation: Floor 2 Side A containment installed; Floor 3 Side A mostly installed but still partial.
- Publish two companion notices (RMD/carpet anticipated week Nov 16–20; Fire Watch continuing Nov 14–15) and keep the past November 12 carpet target as superseded history, not a current schedule.
- Refresh dated resident-safe KB JSON for corridor, Fire Watch and bilingual FAQs. Preserve issued City permit BC2628687 and distinguish containment prep from carpet removal, drywall demolition, clearance and final restoration.
- Keep Building Management as the source of formal access notices; do not invent RMD identification, confirmed visit, specific carpet-removal day, Fire Watch guard count or work authorization.
- Maintain approvalStatus=draft and avoid push notifications. Update app data-fetch cache busting, static no-JS fallback and PWA cache version; leave unrelated tabs and schedule unchanged.


## November 14, 2026 — MTD test-first budget and Pancho group navigation
- Render the six assessment categories in Pancho's requested order. Preserve original MTD test scope titles and their budget and expense tracking, with expense-active trades in descending order within each section.
- Use accountant printout codes 2382.03, .04, .05, .08, .10, .11 only for matching categories. Show 2382.13 strictly as a contingency funding code, not as a Remediation expense code.
- MTD values: SIRS $256,225/$193,327.97; HVAC $1,647,000/$1,311,014.66; ELSS $2,562,500 approved/$2,518,761.56 projected/$563,470 expense-to-date from 2027 tracker; Dewatering combined $699,673/$70,452.50; Exterior $1,294,583 scope; Contingency-funded work $658,566.25 scoped/$418,234.92 itemized tracking.
- Follow Pancho on Miscellaneous ($150,000 budget / 0% expensed) and disclose conflicting $82,000 entry in MTD test. Keep accountant photo totals as independent snapshot and do not double count Remediation/Contingency.
- Operational project labels: Hand Rail Stairwell, Gym, Boiler Room, Parking Lot Lighting, with unverified figures hidden. Keep original donut, controls, scripts, and PWA cache routing.


## November 14, 2026 — MTD test Remediation reconciliation
- Correct the ambiguous $658,566.25 figure: it is exactly formula MTD test EB6, summing planned budget categories in row 6 (EF:EX), not one approved contract.
- MTD test expense category entries in row 20 sum to $418,234.92: $359,919.17 Phase 2, $19,203.75 Phase 1, $6,037.50 Carpet Cleaning, $22,000 Construction Admin/Temporary Dehumidification, $11,074.50 Fire Watch. Derived budget difference $240,331.33.
- MTD test overall expense and balance cells ED20:ED21 currently have #REF! errors. Show calculated subtotals with explicit caution; do not imply book-confirmed cash or add to Oct 9 $2,288,111.13 accounting actual.
- Leave $1,039,295 Contingency budget and $42,266.28 accounting contingency expense out of the Remediation card; they refer to different scope totals.
- Sort Remediation as third by MTD-tracked expenses (different source explicitly labeled); retain category bar design, scope budgets, and collapsed unspent categories.


## November 14, 2026 — Rank financial projects by spending
- Arrange the six Assessment Projects sections from highest to lowest recorded accounting expense: HVAC, ELSS, SIRS, Dewatering, Remediation (not separately reconciled), Exterior (no recorded spending).
- Order the SIRS components by recorded expense: Elevator, Planters, Structural Repairs.
- Preserve the operating-account grouping, source figures, full total assessment, chart, two-colored bars, ELSS Miscellaneous 0% expensed, and all expandable detail.
- Version the Budget deep link and PWA cache.


## November 14, 2026 — Pancho financial presentation correction
- Restored clear tan and green paired bars, Budgeted vs Expensed, with percent expensed for each active assessment group.
- Replaced confusing Project Spending list with six ordered Assessment Projects sections: SIRS, HVAC, ELSS, Dewatering, Exterior Concrete Restoration, Remediation.
- Separated Operational Acct Sourced Projects: Hand Rail Stairwell, Gym, Boiler Room; no invented expense numbers.
- ELSS subtotal: $2,562,500 approved budget vs $2,518,761.56 itemized projected expense. The October 9 actual of $523,357.65 remains a separate accounting figure; 2027 forecast sheet lists $563,470 to date, subject to reconciliation.
- Explicit correction: ELSS Miscellaneous $150,000 budget and 0% expensed. $32,000/$50,000 MTD test line items are proposed scopes, not actual expensed.
- Remediation is assessment-funded from contingency; it is not a second addition to the assessment. Recorded remediation-specific expenses remain unconfirmed.
- Preserve full $7,500,000 assessment allocation, existing chart, details for actual-expense projects, source citations, and PWA compatibility.


## November 14, 2026 — Prioritize nonzero project information
- Hide four project cards with $0.00 recorded spending from the main Budget tracker, prioritizing eight active, nonzero projects.
- Hide zero-valued prior-years and YTD breakdown cells and empty no-budget labels on active cards. Preserve nonzero approved budgets and future budget allocations, which remain collapsed by default.
- Keep the chart-first navigation, MTD Miscellaneous $82,000 tracking, $7,500,000 assessment and $2,288,111.13 recorded spending untouched.
- Version Budget URL and PWA cache.


## November 14, 2026 — Miscellaneous MTD test cost tracking
- Show Miscellaneous within ELSS using current MTD test values: $150,000 budget, $82,000 project expenses and $68,000 remaining (54.7% used).
- Show the $32,000 Remediation & Stairwell Railing and $50,000 Corrected Rousseau Contractors Proposal line values only as MTD test category tracking; they sum to $82,000.
- Keep the Oct 9 accounting screenshot total $2,288,111.13 unchanged. Do not reclassify to Operational / Not Part of Assessment without source-of-funds confirmation.
- Preserve original chart-first styling, all project cards, forecasts and underlying budget allocations.


## November 14, 2026 — Apple-style Budget UI v6
- Put the original interactive budget-allocation donut before the financial tracking report.
- Replace the horizontally scrolling 8-column report with 12 responsive expandable project cards, prioritizing five highest-budget projects and a single Show All control.
- Chart selections navigate to the matching coded construction cards instead of displaying legacy expense figures from an older snapshot. Preserve chart and existing underlying calculations in hidden compatibility nodes.
- Preserve source numbers: MTD Test $7.5M total, October 9 2026 accounting report $6,349,693 allocation, $2,288,111.13 spent, $4,061,581.87 remaining, and 73 SPA expense transactions in optional invoice details.
- Keep 2028 and 2030 allocation cards. Update cache and Budget tab routing.


## November 14, 2026 — Construction budget + accounting code report
- MTD test is the reference for the full $7,500,000 construction budget: $6,460,481 projects + $1,039,519 contingency.
- Render the October 9 accounting printout as coded 2026 financial tracker (12 lines): $6,349,693 budget, $695,049.97 prior actual, $1,593,061.16 2026 actual, $2,288,111.13 total spent, $4,061,581.87 remaining.
- Add codes 2382.03 / 2382.04 / 2382.05 / 2382.08 / 2382.10 / 2382.11 / 2382.13 / 2382.14, expandable SPA vendor entries, and MTD test construction estimate details; bid estimates are not booked as spent.
- Show 2028 $1,057,563 and 2030 $92,744 as separate forward allocations (2026 + 2028 + 2030 = $7.5M). Keep old interactive charts under optional disclosure and refresh PWA.
- Sources: MTD test (gid 94632371), SPA expenses (gid 1150414805), October 9, 2026 accounting printout.


## November 14, 2026 — Consolidated SPA expense ledger
- Replace blank operational placeholders with actual SPA expense records from the FINAL Assessment Spreadsheet, tab SPA expenses, gid 1150414805.
- Add 8 expandable categories and 73 original dated vendor entries. Total: $1,711,577.19 (Bills + Expenses minus a $450 Deposit).
- Show the ledger total on the dashboard; label as recorded SPA expenses, NOT verified cash paid. Preserve all existing assessment project allocation values and charts.
- Keep separately funded operating costs out of this SPA ledger until source documents support them.


## November 13, 2026 — SPA expenses ledger reconciliation
- Sync reported (Bill/Expense) lines from FINAL - Assessment Spreadsheet / SPA expenses (gid 1150414805): Dewatering $71,102.50; Elevator Shoring $106,498.47; Structural Repairs $42,400.00; Planters $58,300.00; Central HVAC remains $1,311,014.66.
- Project overview: Elevator + Structural $148,898.47, Planters $58,300.00. Correct details to match group totals and avoid allocating planters twice.
- Do not treat Bills as confirmed cash paid. Operational non-assessment placeholders and approved total assessment remain unchanged.


## November 13, 2026 — Compact Operational Budget v2
- Revert to the previous Budget design and preserve all existing assessment figures/charts.
- Replace detailed operational commentary with a compact numeric tracking table (Elevator, Planters, HVAC, Gym & Sauna, Miscellaneous, Total).
- Unknown non-assessment amounts display as dashes, not zero or estimated costs; assessment totals are not changed.


## November 13, 2026 — Operational budget register (separate from assessment)
- Add a visible 'Operational — Not Part of Assessment' panel for elevator-related work, planters, HVAC, gym/sauna and miscellaneous operating costs, with pending-documentation statuses (unknown amounts are not zero).
- Preserve the $7.5M Special Assessment, current project allocations, graphs, and existing cost figures; do not transfer expenses before HOA invoice/funding verification.
- Track Pancho budget reconciliation, Tiana gym records and Owen Fire Watch check issuance as unverified follow-ups.
- Correct outdated BC2628687 permit-pending language without claiming work executed or invoiced.
- Refresh Budget navigation version and resident PWA cache.


## v12-progress (2026-10-27)
- Sequence renamed **Progress**; model-first layout; disclosures moved below the sequence.
- New **Permits** tab driven by `data/permits.json` (23 records from the Oct 27 Master Permit Exhibit).
- New navigation icons and floating glass bar; luxe visual layer (`assets/luxe.css`, `assets/resident-luxe.css`).
- Service worker v12 with network-first caching for `notices.json` and `permits.json`.

## v12.1 (2026-10-28)
- Fix: Updates hero text was white on a light background (ivory.css removed the dark gradient but app.css text colors stayed white). Hero and "Latest information" card now use dark ink on light surfaces. Automated contrast check at 390 px: no text below 3:1.

## v13 (2026-10-28)
- Original Stone Building Solutions and MTD logos, transparent background (Stone wordmark set in navy for light surfaces).
- Header reduced to one row of logos; camera and balconies moved into a "View options" menu; stage title shown in large type under the model; interior stage chips moved out of the 3D view.
- Updates: inside the app, the resident page hides its own header and bottom menu.

## v13.1 (2026-10-28)
- Phones, Interior: the 3D view is 420 px tall and the controls sit below it in full (no clipped area or empty block).
- Phones, Plans: taller view; drawing caption on a light surface instead of the dark band; toolbar restyled.
- Model re-measures itself after switching Building / Interior / Plans.

## v14 (2026-10-28)
- Plans view removed; Progress now has Building and Interior.
- Interior 3D: opaque matte-white walls, solid floor slab with the drawing as a faint reference, two-light setup, sharper rendering on high-density screens, no fog, closer default Overview camera; engineering label removed from the model.
- New app icon (MTD over the building) for home screen, PWA and favicon.

## v17-bd1 · Budget reconciliado con la hoja de la Junta (F. Diez-Rivas)
- Amount Budgeted for Projects $6,460,481.00 + Contingency $1,039,519.00 = $7,500,000.00.
- Contingencia: $1,132,039 → $1,039,519 (−$92,520). Proyectos: $6,367,961 → $6,460,481 (+$92,520).
- Los 10 proyectos detallados suman $6,367,961.00; la diferencia de $92,520.00 aparece como "Project Budget · Breakdown Pending" hasta que la Junta entregue el desglose por proyecto en noviembre. No se asignó a ningún proyecto.
- Costos reportados sin cambios. Truist Closing Fees ($2,450) y Truist Commitment Letter ($5,000) no se incorporaron: falta confirmar si son costos del proyecto o del financiamiento.

## November 2, 2026 — Gym inspections & conditional encapsulation
- Resident-safe Gym project snapshot updated to the Nov 2 coordination call: Electrical, Mechanical and Plumbing inspections planned for Tuesday Nov 3; City bookings and inspection passes are **not verified**.
- Schedule and the new Gym upcoming-events card track each trade inspection separately, then tentative Nov 4 encapsulation and Nov 6 custom desiccant box target. The desiccant machine itself remains **unscheduled**; no gym reopening date is confirmed.
- Updated bilingual Gym project detail, FAQ, resident feed, quick updates, embedded offline snapshot and PWA cache. Did not change 3D models, budgets, permit status, or publish a push notification.

## November 2, 2026 — Latest / Recent chronological feed fix
- Fixed resident Updates hero incorrectly pinned to the first corridor notice, ignoring newer gym notices.
- Latest now selects the newest dated resident-safe notice; Recent shows the four next latest distinct projects sorted by date, excluding the featured project.
- Updated static fallback markup for offline/slow-load, both ES/EN dynamic content, cache-busting script URL, and service-worker cache. Project data, verified permit states and user-facing notices unchanged.

## Fix: animación de puertas de Superior Door (etapa 9)
- Causa 1: `assets/superior-tour.js` se inyectaba desde index.html, pero el motor de reconstruction.html está dentro de un IIFE, así que el addon no veía `CONT`, `computeSchedule` ni `apply` y salía sin hacer nada.
- Causa 2: `computeSchedule()` dejaba la etapa 9 en `null`, así que `mPS(8)` valía siempre 0 y el bloque de animación de `apply()` nunca corría.
- Ahora las puertas se programan dentro de `computeSchedule()`: una semana ilustrativa por piso, después de la pintura, una por semana (opción A). El total no cambia (120 / 115 / 140 días).
- La guía interior vuela a la vista del vestíbulo cuando las puertas están activas y marca la etapa como "(ilustrativo)"; la lista de trades dice "· ilustrativa".
- Se eliminó el addon (index.html y assets/superior-tour.js). Textos aclaran que el permiso de puertas no está radicado.

## November 3, 2026 — HVAC Trane Next Payment Upcoming
- Added prominently displayed **Next Payment Upcoming – Trane $120,434.50**, the anticipated final 10% milestone of the $1,204,345 chiller replacement contract.
- Trane confirmed Oct 29 that the final invoice had not been issued. The feature states invoice and due date pending; it is **not** a confirmed payable, booked expense, or cash payment.
- Mirrored this status within the Central HVAC contract breakdown, and refreshed budget navigation and service-worker cache. **No project budgets, recorded costs, or expense calculations changed.** CO #1 permit fees were not added again pending accounting/contract verification.

## November 3, 2026 — Sciens ELSS Fire Alarm Application Reference
- Confirmed Sciens coordinator Jany Martinez communicated **FP1126-7824**, replacing the stale 'Not assigned' entry for building-wide ELSS fire alarm.
- Updated Permits register, JS fallback, bilingual resident KB and FAQ, project news status, schedule reference, offline KB backup, cache versions and main navigation. Added a concise in-app informational notice; **no push notification sent**.
- City receipt, plan-review stage, master permit relationship, issuance and work authorization remain unverified. Do not confuse with sprinkler FP0826-7612 or gym/Genset fire alarm.
- No budgets or costs modified.

## pilot1 · Hallway Remediation: piloto del piso 2 dentro del modelo real
- La secuencia del piloto reemplaza el plan de 24 semanas en Interior y Building, sin cambiar la torre real (podio, piscina, plantas, marina), la geometría de Relats ni el drywall con moho existente.
- Zonas por lado de pared y tramo: A1 (fucsia, lado derecho del tramo norte en la imagen marcada), B1 (morado, enfrente), A2 (fucsia, borde superior de ambos brazos y tramo central), B2 (morado, bordes inferiores). Barrera de 2 ft y paso previsto de 3 ft del lado libre.
- Recorrido guiado de 16 pasos estilo DERM (lunes 9 a domingo 15 de noviembre de 2026): edificio, zonas, recorrido inicial, caja GFCI, barrera A1, retiro del drywall con moho, limpieza y preparación de A2, relevo de las 5, noche con fire watch, AirMD, espera del clearance escrito, reconstrucción, cruce A1→B1, alfombra y Ram Board, cierre del viernes y fin de semana.
- Personajes con logo (MTD, ANGEL Electrical, SERVPRO, AirMD, Drywall, inspección simulada, logística) y fire watch como bombero; caja GFCI y air scrubber según fotos.
- Luces del pasillo según las fotos (luminarias bajas junto al zócalo, EXIT y colgante al fondo; sin cuadros). Día, atardecer, noche y amanecer.
- Escenarios: AirMD pasa / correcciones / reporte demorado; miércoles trabaja o libre; alfombra jueves, miércoles o no; A2 simultánea o solo preparación.
- Building muestra el estado del piloto (piso 2), piso 3 como próxima fase y el resto en espera.
- Incluye stormwater.html con las correcciones de Treatment / DERM.

## pilot3 · Hallway Remediation: tour guiado cinematográfico (permiso BC2628687 emitido 06/11/2026)
- Progress con una sola pestaña "Hallway Remediation" (edificio exterior + pasillo en un mismo recorrido) y "Storm drains". Solo una escena 3D activa a la vez: Storm drains se carga al abrirse y se descarga al salir; el modelo del edificio se pausa.
- Tour de 21 pasos: entrada desde el edificio con corte del piso 2; piloto del piso 2 por lados (lado A completo semana 1, prueba AirMD lunes 16, clearance y cambio al lado B, drywall con inspecciones 1180/1150 como programadas, prueba del lado B, drywall B con pausa de Thanksgiving, pintura blanca, Superior Doors, Sciens rociadores y alarma); interludio exterior de la semana 3 y plan completo semanas 5–13 en zigzag por grupos de 4 pisos (3–6, 7–10, 11/12/14/15, 16–19, 20/21/PH), máximo 4 pisos con barreras (barreras del grupo nuevo después del clearance del martes).
- Barreras de 2 ft desde la cara del panel con moho hacia el centro del pasillo; paso de 3 ft del otro lado; línea verde solo con barreras.
- Personajes: máximo 3 por equipo (ala norte, oeste y este); logos sin fondo sobre la cabeza; etiquetas con la acción solo de cerca; AirMD recorre todo el lado por el pasillo.
- Tiempo sin horas: reloj, sol/luna, días y semana; noches rápidas; fire watch breve.
- Cámara aérea con encuadre del lado completo y movimiento lateral lento; títulos de capítulo; vista exterior translúcida con pisos coloreados por oficio, etiquetas por piso, leyenda, contador de pisos con barreras y mini gráfico del zigzag.
- Interfaz a pantalla completa: franja superior con íconos (edificio, pasillo, planos, pantalla completa), tarjeta compacta deslizable, botón "Volver al modelo" en los planos.
- data/permits.json: BC2628687 emitido el 06/11/2026 con las inspecciones de la tarjeta. Fechas del tour tentativas; no representan trabajo ejecutado.

## pilot4 · Ajustes de pantalla
- El visor se ajusta a la pantalla visible (debajo del encabezado y sobre la barra inferior): la tarjeta del tour con ▶ se ve al abrir.
- La barra de progreso de la tarjeta marca en color los pasos completados.

## pilot5 · Simulador
- Simulador debajo del visor: grupos de 3, 4 o 5 pisos (zigzag, gráfico, edificio y tour se recalculan), fecha de inicio, resultado de AirMD, velocidad y feriados (Veterans Day, Thanksgiving, Navidad, Año Nuevo, MLK).
- Resumen en vivo: grupos, pisos con barreras a la vez, semanas de remediación y drywall, semana y fecha de fin con pintura/puertas/Sciens, pruebas de AirMD y semanas con fire watch. Aviso para grupos de 5 (Fire Marshal, cuadrillas y capacidad eléctrica).
- Se ocultan las capas y la ficha del plan anterior; la ficha del piso resume Lado A y Lado B.

## pilot6 · Elevador de servicio
- Elevador de servicio ubicado en la abertura del muro oeste del tramo norte (según marca del PM): puerta y etiqueta "Elevador de servicio"; todas las cuadrillas, rollos de alfombra y bolsas entran y salen por ahí.

## pilot7 · Elevador de servicio corregido
- El elevador de servicio pasa al lado B del tramo norte (marca del PM): abertura en el muro B, pasillo corto marcado en amarillo y puerta del elevador detrás. Cuadrillas, material y relevos usan esa ruta.

## pilot8 · Puerta del elevador y separación de personajes
- Cabina del elevador de servicio detrás del muro B con la puerta en la cara donde llega el pasillo corto (marca del PM); ruta de cuadrillas ajustada.
- Los personajes mantienen al menos ~2.6 ft de separación y los logos se escalonan en altura cuando hay varias personas cerca, para que se lean.

## pilot9 · Acceso al vestíbulo de ascensores
- El panel con moho que aparecía junto a las puertas de Superior era el acceso al vestíbulo de ascensores: queda como abertura permanente (no se muestra drywall ni se cuenta en el lado B) con la etiqueta "Acceso al vestíbulo de ascensores".

## pilot10 · Acceso al vestíbulo libre
- En el acceso al vestíbulo de ascensores se retiraron los montantes (framing) que quedaban en medio; la abertura queda libre con un marco blanco (jambas y cabezal).
