#!/usr/bin/env python3
"""Builds data/project-state.json, the single source the Environmental Digital Twin layer reads.

Edit the ACTIVITIES list or add a snapshot, run this script, and the 3D view, guided tours,
"What's Changed Today?", permit tracker, timeline and executive summary all update.
No animation code needs to change.
"""
import json, os, copy
FLOORS = [str(n) for n in list(range(2, 13)) + list(range(14, 22))] + ["PH"]
SRC_COASTAL_1 = "Coastal IEC report, Dec 9, 2026"
SRC_COASTAL_F = "Coastal IEC final report with labs, Dec 14, 2026"
def A(id, project, location, floor, zone, orientation, status, desc, nxt, deps, source, verif, anim, cam, prio, updated, progress=None, **extra):
    d = dict(id=id, project=project, location=location, floor=floor, zone=zone, orientation=orientation,
             previousStatus="", currentStatus=status, progress=progress, lastUpdated=updated, description=desc,
             nextAction=nxt, dependencies=deps, source=source, verificationStatus=verif, animationType=anim,
             cameraTarget=cam, tourPriority=prio)
    d.update(extra); return d
ZONE = {"W": "A", "N": "A", "E": "B", "S": "B"}
def base():
    a = []
    HR = "Hallway remediation"
    for f in FLOORS:
        st = {"containment": "upcoming", "carpet": "upcoming", "drywall": "upcoming", "cleaning": "upcoming", "testing": "upcoming", "reconstruction": "upcoming"}
        status, desc, prio, verif, src, upd = "upcoming", "Visible growth encapsulated and carpet sealed as interim stabilization. Definitive remediation not started.", 10, "verified", SRC_COASTAL_1, "2026-12-09"
        if f == "2":
            st.update(containment="completed", drywall="in_progress", cleaning="in_progress", testing="pending_review")
            status, prio = "pending_review", 70
            desc = "Pilot floor. Side A remediation and AirMD testing were completed Nov 18. Coastal observed remaining growth on Dec 7, so the floor is not cleared. Work is paused pending the Coastal protocol and approvals."
            src = "Resident notice Nov 18, 2026; " + SRC_COASTAL_1
        if f == "3":
            st.update(containment="in_progress", drywall="in_progress")
            status, prio = "pending_review", 60
            desc = "Partially remediated. Work paused Dec 7 pending the Coastal protocol and approvals."
            src, verif = "MTD coordination; resident notice Dec 7, 2026", "reported by MTD"
        if f in ("6", "7", "8"):
            st.update(carpet="completed")
            desc = "Carpet, pad and tack strip removal with subfloor treatment reported 100% complete (SERVPRO field reports Dec 1-2). Wall remediation not started."
            src, upd = "Resident notice Dec 2, 2026 (SERVPRO daily field reports)", "2026-12-02"
        a.append(A("hr-f" + f, HR, ("Penthouse" if f == "PH" else "Floor " + f) + " hallways", f, "A,B", "all", status, desc,
                   "Resume under Coastal's protocol once the Board approves the pending proposals. Independent clearance by Coastal before any wall is closed.",
                   ["Board approval of Proposal A", "Updated SERVPRO documents", "Coastal clearance per floor"], src, verif, "stages", "floor:" + f, prio, upd, stages=st))
    a.append(A("hr-proposal-a", HR, "Floors 2 to Penthouse", None, "", "", "pending_review",
               "Proposal A, additional remediation under Coastal's protocol: scope under review. Not authorized.",
               "Board written approval.", ["Guaranteed maximum price wording from SERVPRO"], "MTD email to the Board, Dec 10, 2026; SERVPRO estimates Nov 20 (reissued Dec 14)", "pending approval", "sweep", "building", 80, "2026-12-10", quantity="29,565 SF maximum"))
    a.append(A("hr-proposal-b", HR, "Floors 2 to Penthouse", None, "", "", "pending_review",
               "Proposal B, hallway reconstruction after clearance: scope under review. Not authorized.",
               "Board written approval.", ["Coastal written clearance per floor"], "MTD email to the Board, Dec 10, 2026; SERVPRO estimate Nov 20", "pending approval", "sweep", "building", 75, "2026-12-10", quantity="52,000 SF drywall"))
    a.append(A("hr-priority", HR, "Floors 3, 5, 6, 7, 17, 19, 20", None, "", "", "pending_review",
               "Priority interim intervention (HEPA air filtration and cleaning): SERVPRO estimate for seven floors, received Dec 10. Not authorized.",
               "Coastal to indicate the scope per floor; Board approval.", ["Coastal direction", "Board approval"], "SERVPRO estimate FIFTYSIXEMERGENCYHMR, Dec 10, 2026", "pending approval", "pulse", "building", 78, "2026-12-10"))
    a.append(A("hr-windows", HR, "West hallway windows, Floors 17 to Penthouse", "17", "A", "W", "pending_review",
               "West hallway window sealing with water testing before and after. The Board expressed support by phone on Dec 10; written confirmation, scope and pricing are pending.",
               "Written Board confirmation; obtain proposals.", ["Board written confirmation", "Waterproofing proposals"], "MTD email to the Board, Dec 10, 2026", "pending approval", "highlight", "floor:20:W", 72, "2026-12-10"))
    a.append(A("hr-carpet", HR, "Floors 2 to Penthouse", None, "", "", "in_progress",
               "Carpet, pad and tack strip removal: change order approved Nov 20. Floors 6, 7 and 8 reported complete Dec 1-2.",
               "Continue by floor.", [], "JobTread change order MTD2026-034-80; resident notice Dec 2, 2026", "verified", "stages", "floor:7", 40, "2026-12-02", quantity="3 of 20 floors reported complete"))
    CF = "Coastal environmental findings"
    for f, o, n, note, cam_p in [("5", "S", "1,893", "above the outdoor reference of 187", 90), ("7", "W", "840", "above the outdoor reference of 187", 88), ("17", "N", "867", "above the outdoor reference of 187", 88), ("20", "W", "787", "above the outdoor reference of 187", 88)]:
        a.append(A("cf-air-%s%s" % (f, o), CF, "Floor %s %s hallway" % (f, {"S": "South", "W": "West", "N": "North"}[o]), f, ZONE[o], o, "finding",
                   "Priority air-quality control area: %s spores/m3, %s. A technical finding, not a medical one, and not a clearance." % (n, note),
                   "Air filtration first; early place in the remediation sequence.", ["Board approval of the priority intervention"], SRC_COASTAL_1, "verified", "pulse", "floor:%s:%s" % (f, o), cam_p, "2026-12-09", quantity=n + " spores/m3"))
    for f, o, n, sp in [("3", "W", "120", "Stachybotrys"), ("6", "S", "107", "Chaetomium"), ("19", "N", "173", "Chaetomium")]:
        a.append(A("cf-moist-%s%s" % (f, o), CF, "Floor %s %s hallway" % (f, {"S": "South", "W": "West", "N": "North"}[o]), f, ZONE[o], o, "finding",
                   "Moisture indicator: %s spores/m3, below outdoors, with %s detected, a type linked to water-damaged materials." % (n, sp),
                   "Find and correct the moisture source; early place in the sequence.", [], SRC_COASTAL_1, "verified", "pulse", "floor:%s:%s" % (f, o), 82, "2026-12-09", quantity=n + " spores/m3"))
    for f, o, n, where in [("4", "E", "1,271,720", "east base wall in containment"), ("7", "S", "12,717,000", "west wall of the south hallway"), ("17", "W", "565,200", "west wall at the west window")]:
        a.append(A("cf-wall-%s" % f, CF, "Floor %s, %s" % (f, where), f, ZONE[o], o, "finding",
                   "Wall surface sample confirmed growth: %s spores/cm2. Coastal's protocol calls for removal 2 feet beyond visible growth." % n,
                   "Wall removal inside containment once authorized.", ["Board approval of Proposal A"], SRC_COASTAL_1, "verified", "highlight", "floor:%s:%s" % (f, o), 76, "2026-12-09", quantity=n + " spores/cm2"))
    for f, what in [("18", "West hallway window sill: elevated moisture reading."), ("20", "West hallway window sill: elevated moisture reading."), ("21", "West hallway subfloor below carpet: elevated moisture reading.")]:
        a.append(A("cf-water-%s" % f, CF, "Floor %s west hallway" % f, f, "A", "W", "finding", what, "Window sealing and drying before reconstruction.", ["West window sealing"], SRC_COASTAL_1, "verified", "highlight", "floor:%s:W" % f, 66, "2026-12-09"))
    a.append(A("cf-cat3-21", CF, "Floor 21 west hallway carpeting", "21", "A", "W", "pending_review", "Category 3 flooring sample collected Dec 7. Laboratory result pending.", "Await laboratory result.", ["Daane Labs result"], SRC_COASTAL_1, "verified", "pulse", "floor:21:W", 68, "2026-12-09"))
    a.append(A("cf-cat3-2", CF, "Floor 2 south containment flooring", "2", "B", "S", "pending_review", "Category 3 flooring sample collected Dec 7. Laboratory result pending.", "Await laboratory result.", ["Daane Labs result"], SRC_COASTAL_1, "verified", "highlight", "floor:2:S", 30, "2026-12-09"))
    a.append(A("cf-cat3-11", CF, "Floor 11 subflooring", "11", "", "all", "pending_review", "Category 3 flooring sample collected Dec 7. Laboratory result pending.", "Await laboratory result.", ["Daane Labs result"], SRC_COASTAL_1, "verified", "highlight", "floor:11", 30, "2026-12-09"))
    a.append(A("cf-ph", CF, "Penthouse hallways", "PH", "", "all", "upcoming", "Penthouse not included in the Dec 9 report. Coastal return visit scheduled Dec 10.", "Coastal to sample the Penthouse.", ["Coastal return visit"], SRC_COASTAL_1, "verified", "highlight", "floor:PH", 64, "2026-12-09"))
    a.append(A("cf-meter", CF, "Meter rooms, Floors 3, 4, 6, 8, 9, 10, 15, 17, 18", None, "", "", "pending_review", "Meter rooms or closets were not accessible on Dec 7.", "Coordinate access for inspection.", ["Building access"], SRC_COASTAL_1, "verified", "sweep", "building", 35, "2026-12-09"))
    a.append(A("cf-summary", CF, "All hallways, Floors 2 to 21", None, "", "", "finding", "57 indoor air samples: 50 normal, 7 identified for attention. Visible growth on hallway walls on every floor.", "Adopt Coastal's protocol and clearance criteria.", ["Board approval"], SRC_COASTAL_1, "verified", "sweep", "building", 95, "2026-12-09", quantity="50 of 57 air samples normal"))
    CV = "Dewatering and Class V permit"
    a.append(A("cv-submit", CV, "Miami-Dade RER/DERM", None, "", "", "upcoming", "Class V permit package prepared (Dec 7).", "Submit the application.", [], "Resident notice Dec 7, 2026", "verified", "tracker", "site:garage", 58, "2026-12-07", trackerOrder=1, trackerLabel="Application submitted"))
    a.append(A("cv-fees", CV, "Miami-Dade RER/DERM", None, "", "", "upcoming", "Upfront fees due with the application.", "Pay upfront fees.", ["Application submitted"], "Resident notice Dec 7, 2026", "verified", "tracker", "site:garage", 20, "2026-12-07", trackerOrder=2, trackerLabel="Upfront fees"))
    a.append(A("cv-intake", CV, "Miami-Dade RER/DERM", None, "", "", "upcoming", "Intake review follows submission.", "Intake review.", ["Upfront fees"], "Resident notice Dec 7, 2026", "verified", "tracker", "site:garage", 20, "2026-12-07", trackerOrder=3, trackerLabel="Intake review"))
    a.append(A("cv-tech", CV, "Miami-Dade RER/DERM", None, "", "", "upcoming", "Technical review follows intake.", "Technical review.", ["Intake review"], "Resident notice Dec 7, 2026", "verified", "tracker", "site:garage", 20, "2026-12-07", trackerOrder=4, trackerLabel="Technical review"))
    a.append(A("cv-issue", CV, "Miami-Dade RER/DERM", None, "", "", "upcoming", "Permit not issued.", "Permit issuance by the County.", ["Technical review"], "Resident notice Dec 7, 2026", "verified", "tracker", "site:garage", 20, "2026-12-07", trackerOrder=5, trackerLabel="Permit issued"))
    a.append(A("cv-system", CV, "Lower garage, four pumping stations", None, "", "", "upcoming", "Proposed temporary dewatering: four pumping stations, filtration, and a discharge route toward Indian Creek. Proposed only. The system is not authorized for operation and the discharge is not confirmed.", "Operate only after the County issues the permit.", ["Class V permit issued"], "App stormwater module (RJM 25-009 plans); resident notice Dec 7, 2026", "proposed", "flow", "site:garage", 62, "2026-12-07", trackerOrder=6, trackerLabel="System authorized to operate", proposed=True))
    EL = "ELSS and fire protection"
    a.append(A("el-alarm", EL, "Building-wide", None, "", "", "pending_review", "Fire alarm application FP1126-7824: resubmittal as one combined PDF requested (Nov 18). Not issued.", "City review.", ["City review"], "Resident notice Nov 18, 2026", "verified", "riser", "core:alarm", 50, "2026-11-18", stage="permitting"))
    a.append(A("el-sprinkler", EL, "Building-wide", None, "", "", "pending_review", "Fire sprinkler application FP0826-7612: file uploaded Nov 17, pending review. Not issued.", "City review.", ["City review"], "Resident notice Nov 18, 2026", "verified", "riser", "core:sprinkler", 50, "2026-11-18", stage="permitting"))
    a.append(A("el-doors", EL, "Elevator lobbies, each floor", None, "", "", "upcoming", "Smoke enclosure doors: design coordination. Permit package not confirmed submitted or issued.", "Finalize drawings and submit.", ["Final plans", "City review"], "Resident notice Oct 27, 2026", "last verified Oct 27, 2026", "riser", "core:doors", 30, "2026-10-27", stage="design"))
    a.append(A("el-dampers", EL, "Building-wide", None, "", "", "upcoming", "Fire dampers: no verified update on file.", "Confirm status with the design team.", [], "No verified update", "not verified", "riser", "core:dampers", 15, "2026-10-27", stage="design"))
    a.append(A("el-stairs", EL, "Stairwells", None, "", "", "pending_review", "Stair pressurization and corridor smoke control: Relats Engineering design package expected Dec 11 (per MTD's Dec 7 update). Receipt not verified.", "Review the design package; coordinate permitting.", ["Relats design package"], "Resident notice Dec 7, 2026", "last verified Dec 7, 2026", "riser", "core:stairs", 45, "2026-12-07", stage="design"))
    a.append(A("el-extension", EL, "City of Miami Beach Fire", None, "", "", "upcoming", "ELSS compliance extension request in preparation.", "Submit the request.", [], "MTD coordination", "reported by MTD", "sweep", "building", 40, "2026-12-09"))
    a.append(A("el-firewatch", EL, "Building-wide", None, "", "", "in_progress", "Fire Watch active under the Fire Marshal requirement: weekdays 5:00 p.m. to 8:00 a.m. and 24 hours on weekends, until formally released.", "Continue until released by the authority having jurisdiction.", ["Fire Marshal release"], "Resident notice Dec 9, 2026", "verified", "firewatch", "building", 55, "2026-12-09", layer="firewatch"))
    EV = "Elevators"
    a.append(A("ev-permit", EV, "Service / freight elevator", None, "", "", "completed", "Commercial elevator repair permit EVC1026-3372 issued Nov 24, 2026 (valid through May 23, 2027).", "None.", [], "Resident notice Dec 7, 2026", "verified", "shaft", "core:elevator", 25, "2026-11-24"))
    a.append(A("ev-shutdown", EV, "Freight elevator", None, "", "", "upcoming", "Scheduled: freight elevator out of service from Friday, Dec 18, 2026 at 6:00 p.m. for refurbishment by VTS, until the work is complete and it passes the City's final inspection.", "VTS refurbishment; City final inspection.", ["VTS materials", "City final inspection"], "Resident notice Dec 9, 2026", "last verified Dec 9, 2026", "shaft", "core:elevator", 65, "2026-12-09", scheduled="2026-12-18"))
    OT = "Other projects"
    a.append(A("ot-guardrails", OT, "Stairwells", None, "", "", "pending_review", "Stairway guardrails (BC2628393): signed combined plans A1.0/A1.1 received Dec 10. Last official result on record is the Dec 3 failed review.", "Resubmit and complete the City review.", ["City review"], "Resident notice Dec 10, 2026", "verified", "riser", "core:stairs", 30, "2026-12-10"))
    a.append(A("ot-parking", OT, "Parking lot", None, "", "", "pending_review", "Parking lot lighting: electrical application ELC2617980 awaiting clerk review. No permit issued. Compliance deadline reported as Mar 17, 2027.", "Clerk review; permit issuance.", ["City review"], "Resident notice Nov 18, 2026", "last verified Nov 18, 2026", "highlight", "site:parking", 28, "2026-11-18"))
    a.append(A("ot-lighting", OT, "Hallways", None, "", "", "pending_review", "Hallway lighting: separate electrical intake BPI2650811 under BC2628687. Issuance and inspections unverified.", "Confirm trade permit issuance.", ["City review"], "Resident notice Dec 10, 2026", "verified", "sweep", "building", 22, "2026-12-10"))
    a.append(A("ot-chiller", OT, "Mechanical", None, "", "", "pending_review", "Trane chiller pump replacement: permit MEC2605440 issued Nov 10. Inspections and completion unverified.", "Schedule inspections.", ["Inspections"], "Resident notice Dec 8, 2026", "verified", "highlight", "site:roof", 22, "2026-12-08"))
    a.append(A("ot-boiler", OT, "Mechanical", None, "", "", "pending_review", "Boiler #2 replacement: cost estimate requested from Coral Gables Plumbing on Dec 10. No award.", "Receive the estimate.", ["Contractor estimate"], "Resident notice Dec 10, 2026", "verified", "highlight", "site:roof", 22, "2026-12-10"))
    a.append(A("ot-gym", OT, "Gym / Sauna", None, "", "", "in_progress", "Gym: electrical preparation for fire alarm devices complete; device installation date pending. Gym remains closed.", "Fire alarm device installation; inspections.", ["GENSET scheduling"], "Resident notice Dec 7, 2026", "verified", "highlight", "site:podium", 24, "2026-12-07"))
    a.append(A("ot-planters", OT, "Planters", None, "", "", "upcoming", "Planter restoration: no new activity reported.", "To be scheduled.", [], "No verified update", "not verified", "highlight", "site:podium", 10, "2026-10-27"))
    return a
def apply(acts, changes):
    by = {x["id"]: x for x in acts}
    for cid, ch in changes.items():
        if cid in by: by[cid].update(ch)
        else: acts.append(ch)
    return acts
s0 = base()
# --- Dec 11, 2026: previous verified update -------------------------------------------------
s1 = apply(copy.deepcopy(s0), {
    "el-extension": dict(currentStatus="pending_review", lastUpdated="2026-12-11", description="ELSS extension request for violation FD2025-06502 acknowledged by Chief Joseph Bacallao on Dec 11 and referred to the Fire Marshal and High-Rise Inspector. Extension and revised deadline not confirmed.", nextAction="Await the City's decision.", source="Resident notice Dec 11, 2026", verificationStatus="verified", dependencies=["Fire Marshal decision"]),
    "el-alarm": dict(lastUpdated="2026-12-11", description="Fire alarm permit FP1126-7824 confirmed under review (Dec 11). Not issued.", source="Resident notice Dec 11, 2026"),
    "el-sprinkler": dict(lastUpdated="2026-12-11", description="Fire sprinkler permit FP0826-7612 confirmed under review (Dec 11). Not issued.", source="Resident notice Dec 11, 2026"),
    "ot-guardrails": dict(lastUpdated="2026-12-11", description="Stairway guardrails (BC2628393): City portal confirmed a file upload on Dec 11; combined plans A1.0/A1.1 signed Dec 10. Resubmittal acceptance and issuance unverified.", source="Resident notice Dec 11, 2026"),
})
# --- Dec 14, 2026: current -------------------------------------------------------------------
s2 = apply(copy.deepcopy(s1), {
    "cf-summary": dict(lastUpdated="2026-12-14", description="Final report issued Dec 14. 60 indoor air samples: 51 normal, 9 identified for attention (seven on Dec 7, two in the Penthouse on Dec 10). Visible growth on hallway walls on every floor. Sampling results do not establish post-remediation clearance.", quantity="51 of 60 air samples normal", source=SRC_COASTAL_F),
    "cf-ph": dict(currentStatus="finding", lastUpdated="2026-12-14", description="Penthouse sampled Dec 10. West hallway 3,587 spores/m3 (outdoor reference that day 1,533) and South hallway 707 spores/m3 with Chaetomium, both identified for attention. North hallway 240, normal. Moisture stains noted on the walls.", nextAction="Add the Penthouse to the priority intervention; window sealing before reconstruction.", dependencies=["SERVPRO estimate update", "Board approval"], source=SRC_COASTAL_F, quantity="3,587 and 707 spores/m3", cameraTarget="floor:PH:W", tourPriority=96, orientation="W,S", zone="A,B", animationType="pulse"),
    "cf-cat3-21": dict(currentStatus="critical", lastUpdated="2026-12-14", description="Category 3 confirmed: the carpet sample was positive for Coliform and E. coli. Coastal requires removing and discarding carpet, pad and porous materials that contacted the water, then cleaning and disinfecting the subfloor.", nextAction="Prioritize this area under the approved carpet removal; confirm subfloor disinfection; identify the water source.", dependencies=["SERVPRO scheduling", "Source investigation"], source=SRC_COASTAL_F, tourPriority=98),
    "cf-cat3-2": dict(currentStatus="completed", lastUpdated="2026-12-14", description="Laboratory analysis complete: negative for Coliform and E. coli. This is a lab result for the flooring sample, not an environmental clearance of the floor.", nextAction="None for Category 3. Floor still requires Coastal clearance.", dependencies=[], source=SRC_COASTAL_F),
    "cf-cat3-11": dict(currentStatus="completed", lastUpdated="2026-12-14", description="Laboratory analysis complete: negative for Coliform and E. coli. This is a lab result for the subfloor sample, not an environmental clearance of the floor.", nextAction="None for Category 3. Floor still requires Coastal clearance.", dependencies=[], source=SRC_COASTAL_F),
    "cf-meter": dict(lastUpdated="2026-12-14", description="Meter rooms on Floors 3, 4, 6, 8, 9, 10, 15, 17 and 18 remained inaccessible on the Dec 10 return visit.", nextAction="Coordinate keys with management for a further visit.", source=SRC_COASTAL_F),
    "hr-priority": dict(lastUpdated="2026-12-14", description="Priority interim intervention: SERVPRO estimate for seven floors, reissued Dec 14 referencing Coastal. The Penthouse, newly identified, is not yet included. Not authorized.", nextAction="Add the Penthouse; Coastal to indicate the scope per floor; Board approval.", source="SERVPRO estimate FIFTYSIXEMERGENCYHMR, reissued Dec 14, 2026"),
    "hr-proposal-a": dict(lastUpdated="2026-12-14", description="Proposal A, additional remediation: scope under review. Estimates reissued Dec 14 referencing Coastal's protocol, with the same totals. Guaranteed maximum price wording still to be added. Not authorized.", source="SERVPRO estimates reissued Dec 14, 2026"),
    "hr-carpet": dict(lastUpdated="2026-12-14", description="Carpet, pad and tack strip removal: change order approved Nov 20. Floors 6, 7 and 8 reported complete Dec 1-2. Floor 21 west hallway is now the priority after the Category 3 result.", nextAction="Schedule Floor 21 west hallway first.", cameraTarget="floor:21:W"),
    "hr-f21": dict(lastUpdated="2026-12-14", description="West hallway carpeting confirmed Category 3. Carpet, pad and porous materials there must be removed and discarded and the subfloor disinfected. Wall remediation not started.", tourPriority=50, source=SRC_COASTAL_F),
    "hr-fPH": dict(lastUpdated="2026-12-14", description="Now included in Coastal's protocol removal areas. Visible growth encapsulated; moisture stains on the walls. Definitive remediation not started.", source=SRC_COASTAL_F),
    "cv-submit": dict(currentStatus="completed", lastUpdated="2026-12-13", description="Application CLV-20260370 received by Miami-Dade RER/DERM on Dec 13, 2026.", nextAction="None.", source="Resident notice Dec 14, 2026", tourPriority=85),
    "cv-fees": dict(currentStatus="completed", lastUpdated="2026-12-14", description="Upfront fees paid Dec 14, 2026.", nextAction="None.", source="Resident notice Dec 14, 2026"),
    "cv-intake": dict(currentStatus="completed", lastUpdated="2026-12-14", description="Intake review approved Dec 14, 2026 by Stacy Stewart. Class V permit review assigned to Yaima Diaz Fabelo. EPS estimates Dec 31, 2026 at 9:11 AM for permit review only. Issuance date unconfirmed.", nextAction="None.", source="Miami-Dade EPS tracking, Dec 14, 2026", tourPriority=84),
    "cv-tech": dict(currentStatus="pending_review", lastUpdated="2026-12-14", description="Technical review pending.", nextAction="County technical review.", source="Resident notice Dec 14, 2026", tourPriority=60),
    "cv-issue": dict(lastUpdated="2026-12-14", description="Permit CLV-20260370 is not issued.", source="Resident notice Dec 14, 2026"),
    "cv-system": dict(lastUpdated="2026-12-14", description="Proposed temporary dewatering: four pumping stations, filtration, and a discharge route toward Indian Creek. Proposed only: the permit is not issued, the system is not authorized for operation, and the discharge is not confirmed.", source="App stormwater module (RJM 25-009 plans); resident notice Dec 14, 2026"),
})
# --- Dec 18, 2026: current -------------------------------------------------------------------
SRC_SP = "SERVPRO Remediation Reports, project 26-0312-MLD, Dec 15 and 16, 2026"
_ch = {}
for _f, _d in (("20", "Dec 15"), ("19", "Dec 15"), ("17", "Dec 15"), ("7", "Dec 15"), ("6", "Dec 16"), ("5", "Dec 16"), ("3", "Dec 16")):
    _ch["hr-f" + _f] = dict(currentStatus="in_progress", lastUpdated="2026-12-1" + _d[-1], verificationStatus="reported by SERVPRO", source=SRC_SP,
        description="Interim hallway cleaning reported 100% complete by SERVPRO on " + _d + ": antimicrobial cleaning of walls, ceilings and floors, and fogging. Three air scrubbers remain running. This is not a clearance; no air test after cleaning has been received. Wall remediation under Coastal's protocol has not started.",
        nextAction="Follow-up air test by Coastal: requested by SERVPRO for Dec 21 (Dec 18 update); not confirmed by Coastal.")
_ch["hr-f5"]["nextAction"] = "Follow-up air test by Coastal. SERVPRO's scope 26-0698 schedules hallway work on this floor from Dec 21: carpet, pad and baseboard removal, then the designated drywall and insulation."
_ch["hr-f4"] = dict(lastUpdated="2026-12-18", source="SERVPRO Scope of Work 26-0698", verificationStatus="scheduled, not started",
    nextAction="SERVPRO's scope 26-0698 schedules hallway work on this floor from Dec 21: carpet, pad and baseboard removal, then the designated drywall and insulation. Each hallway is worked in two halves behind a containment barrier.")
_ch["hr-fPH"] = dict(lastUpdated="2026-12-18", nextAction="Interim cleaning date to be confirmed with SERVPRO. The Penthouse is not in the cleaning reports received through Dec 16.")
_ch["hr-priority"] = dict(currentStatus="in_progress", lastUpdated="2026-12-16", source=SRC_SP, verificationStatus="reported by SERVPRO",
    description="Priority interim intervention: SERVPRO reports the hallway cleaning complete on seven floors (20, 19, 17 and 7 on Dec 15; 6, 5 and 3 on Dec 16). Air scrubbers remain running until the next air test. The Penthouse is not in the reports received.",
    nextAction="Follow-up air test by Coastal on the seven floors. Cleaning date for the Penthouse.")
_ch["el-stairs"] = dict(lastUpdated="2026-12-14", source="Relats Engineering email Dec 11, 2026; HDC email Dec 13, 2026", verificationStatus="received, preliminary",
    description="Stair pressurization and corridor smoke control: Relats Engineering sent preliminary mechanical and electrical drawings on Dec 11 (15 sheets), as a progress submission still in development. HDC sent preliminary architectural door drawings on Dec 13. No permit filed.",
    nextAction="Complete design coordination; combine the drawing set; coordinate permitting.")
s3 = apply(copy.deepcopy(s2), _ch)
# --- Current snapshot: derived from data/hallway-progress.json (the same file "Your hallway" and the Schedule read) ---
# To update the model after a new report: edit data/hallway-progress.json, then run this script. No per-floor text lives here.
_HP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "hallway-progress.json"), encoding="utf-8"))
_ASOF = _HP["asOf"]
SRC_R9 = "MTD Hallway Water Damage Baseline Rev 9, Dec 25, 2026"
_HN = {"West": ("West", "Oeste", "W"), "North": ("North", "Norte", "N"), "South": ("South", "Sur", "S")}
def _d(x, es=False):
    y, m, dd = x.split("-"); en_m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][int(m) - 1]
    es_m = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sep.", "oct.", "nov.", "dic."][int(m) - 1]
    return ("%d %s" % (int(dd), es_m)) if es else ("%s %d" % (en_m, int(dd)))
_DEF_EN = "Visible growth encapsulated and carpet sealed as interim stabilization. Definitive remediation not started."
_DEF_ES = "Crecimiento visible encapsulado y alfombra sellada como estabilización provisional. La remediación definitiva no ha iniciado."
_WAIT_EN = "This floor waits its turn in the working schedule: containment, remediation, Coastal clearance and City inspection, reconstruction."
_WAIT_ES = "Este piso espera su turno en el cronograma de trabajo: contención, remediación, clearance de Coastal e inspección municipal, reconstrucción."
_c5 = {}
for _p in _HP["floors"]:
    _f = _p["floor"]; _sd = {}; _st = {}; _name_es = "Pasillos del Penthouse" if _f == "PH" else "Pasillos del piso " + _f
    _tc = _p.get("temporaryClearance") or []; _co = _p.get("contractorCloseout"); _pw = _p.get("plannedWork"); _cl = _p.get("cleaned"); _cc = _p.get("containmentComplete")
    if _cl: _st["emergency"] = "completed"; _sd["emergency"] = _cl
    if _cc: _st["containment"] = "completed"; _sd["containment"] = _cc
    if _p.get("airTestAfter"): _sd["testing"] = _p["airTestAfter"]
    ch = dict(stageDates=_sd, location_es=_name_es, description_es=_DEF_ES, nextAction_es=_WAIT_ES, nextAction=_WAIT_EN)
    _sum = _p.get("summary")
    if _p.get("cleared"):
        ch.update(currentStatus="completed"); _st["testing"] = "completed"
    elif _tc:
        ch.update(currentStatus="temp_clear", tourPriority=85, verificationStatus="Coastal text message; PDF report to follow", source="Coastal IEC email and text message, Dec 22, 2026; " + SRC_R9 + ", p. 54")
        _st.update(cleaning="in_progress", testing="temp_clear")
    elif _co:
        ch.update(currentStatus="reported", verificationStatus="reported by SERVPRO; Coastal written result not received", source="SERVPRO Final Remediation Closeout Report 26-0312-MLD, Dec 23, 2026; " + SRC_R9 + ", p. 51")
        _st["testing"] = "reported"
    elif _pw or (_cc and not _tc):
        ch.update(currentStatus="in_progress", tourPriority=80, verificationStatus="reported by SERVPRO", source="SERVPRO 26-0698-MLD field reports, Dec 21-22, 2026; " + SRC_R9 + ", p. 50, 52, 53")
        if _f == "5": _st["carpet"] = "completed"; _sd["carpet"] = "2026-12-22"
        if _f == "4": _st.update(carpet="in_progress", cleaning="in_progress"); _sd["carpet"] = "2026-12-21"
    if _sum:
        ch.update(description=_sum["en"], description_es=_sum["es"])
        if "currentStatus" in ch:
            ch.update(lastUpdated=_co or ("2026-12-22" if _tc else (_pw or {}).get("start") or _ASOF),
                      nextAction="Coastal's written result; then the floor follows the working schedule." if _co else "Coastal's PDF report and the North hallway result; City wall inspection; then reconstruction of the cleared side and the containment moves to the other side." if _tc else "Complete the scope behind containment, then Coastal's test and the City wall inspection.",
                      nextAction_es="El resultado escrito de Coastal; luego el piso sigue el cronograma de trabajo." if _co else "El PDF de Coastal y el resultado del pasillo Norte; inspección municipal de muros; luego la reconstrucción del lado liberado y la contención pasa al otro lado." if _tc else "Terminar el alcance dentro de la contención; luego la prueba de Coastal y la inspección municipal de muros.")
    if _p.get("fieldUpdate"):
        ch.update(lastUpdated=_p["fieldUpdate"], source=ch["source"] + "; MTD field update Dec 24")
    if _p.get("containmentPending"):
        ch["description"] += " " + _p["containmentPending"]["en"]; ch["description_es"] += " " + _p["containmentPending"]["es"]
        ch["nextAction"] = "Fire Marshal decision on opening this floor; then containment, remediation and Coastal's test."; ch["nextAction_es"] = "Decisión del Fire Marshal para abrir este piso; luego contención, remediación y prueba de Coastal."
    if _p.get("airElevated") and not _cl:
        ch["nextAction"] = "Emergency cleaning date from SERVPRO; follow-up test by Coastal."; ch["nextAction_es"] = "Fecha de limpieza de emergencia por parte de SERVPRO; prueba de seguimiento de Coastal."
    if not _sum and _f in ("6", "7", "8"):
        ch["description_es"] = "Retiro de alfombra, bajo alfombra y listones con tratamiento del subpiso reportado 100% completo (reportes de campo de SERVPRO del 1 y 2 dic.). La remediación de muros no ha iniciado."
    if _p.get("firstHalfComplete"): _st["drywall"] = "in_progress"; _sd["drywall"] = _p["firstHalfComplete"]; ch["firstHalf"] = _p["firstHalfComplete"]
    if _p.get("cleaningCloseout"): _st["testing"] = "reported"; _sd["testing"] = _p["cleaningCloseout"]
    ch["airElevated"] = list(_p.get("airElevated") or [])
    ch["scrubbers"] = bool((_cl or _cc) and not _co)   # air scrubbers reported in place; removed on the closeout floors
    ch["_stages"] = _st; _c5["hr-f" + _f] = ch
    if _tc:
        hs = [_HN[h] for h in _tc]; pend = [_HN[h] for h in ("West", "North", "South") if h not in _tc]
        _c5["cl-f%sT" % _f] = A("cl-f%sT" % _f, "Coastal environmental findings", "Floor %s %s hallways" % (_f, " and ".join(h[0] for h in hs)), _f, "A,B", ",".join(h[2] for h in hs), "temp_clear",
            "Temporary remediation clearance confirmed by Coastal on Dec 22 for the %s hallways (text message). The full PDF report is pending." % " and ".join(h[0] for h in hs), "Coastal's PDF report.", ["Coastal PDF report"],
            "Coastal IEC text message, Dec 22, 2026; " + SRC_R9 + ", p. 54", "Coastal text message; PDF to follow", "highlight", "floor:%s:%s" % (_f, hs[0][2]), 86, "2026-12-22",
            title="Temporary clearance · Floor %s %s" % (_f, " and ".join(h[0] for h in hs)), title_es="Liberación temporal · Piso %s %s" % (_f, " y ".join(h[1] for h in hs)), location_es="Piso %s, pasillos %s" % (_f, " y ".join(h[1] for h in hs)),
            description_es="Liberación temporal de remediación confirmada por Coastal el 22 dic. para los pasillos %s (mensaje de texto). El reporte completo en PDF está pendiente." % " y ".join(h[1] for h in hs), nextAction_es="El PDF de Coastal.")
        for h in pend:
            _c5["cl-f%s%s" % (_f, h[2])] = A("cl-f%s%s" % (_f, h[2]), "Coastal environmental findings", "Floor %s %s hallway" % (_f, h[0]), _f, "A", h[2], "pending_review",
                "%s hallway: inspected by Coastal on Dec 21; no result received." % h[0], "Coastal's result for the %s hallway." % h[0], ["Coastal result"], "Coastal IEC email, Dec 22, 2026; " + SRC_R9 + ", p. 54", "result pending", "highlight", "floor:%s:%s" % (_f, h[2]), 60, "2026-12-22",
                title="%s hallway result pending · Floor %s" % (h[0], _f), title_es="Resultado pendiente del pasillo %s · Piso %s" % (h[1], _f), location_es="Piso %s, pasillo %s" % (_f, h[1]),
                description_es="Pasillo %s: inspeccionado por Coastal el 21 dic.; sin resultado recibido." % h[1], nextAction_es="El resultado de Coastal para el pasillo %s." % h[1])
_n = lambda k: sorted((f["floor"] for f in _HP["floors"] if f.get(k)), key=lambda x: (x == "PH", int(x) if x != "PH" else 0))
_c5["hr-priority"] = dict(currentStatus="reported", lastUpdated="2026-12-23", verificationStatus="reported by SERVPRO", source="SERVPRO reports Dec 15-23, 2026; " + SRC_R9,
    description="Emergency cleaning: SERVPRO reported %d floors cleaned on Dec 15 and 16 and sent closeouts on Dec 23 for floors %s. Coastal inspected on Dec 21; its written results for those floors have not been received. The Penthouse has no cleaning report." % (len(_n("cleaned")), ", ".join(_n("contractorCloseout"))),
    description_es="Limpieza de emergencia: SERVPRO reportó %d pisos limpiados el 15 y 16 dic. y envió cierres el 23 dic. para los pisos %s. Coastal inspeccionó el 21 dic.; no se han recibido sus resultados escritos para esos pisos. El Penthouse no tiene reporte de limpieza." % (len(_n("cleaned")), ", ".join(_n("contractorCloseout"))),
    nextAction="Coastal's written results; Penthouse cleaning date.", nextAction_es="Resultados escritos de Coastal; fecha de limpieza del Penthouse.", title_es="Limpieza de emergencia")
_c5["hr-carpet"] = dict(lastUpdated="2026-12-24", description="Carpet, pad and tack strip removal: floors 6, 7 and 8 reported complete Dec 1-2; floor 5 complete Dec 22; floor 4 complete outside containment per MTD (about 70% overall reported Dec 21). Floor 21 west hallway remains the priority after the Category 3 result.",
    description_es="Retiro de alfombra, bajo alfombra y listones: pisos 6, 7 y 8 reportados completos el 1 y 2 dic.; piso 5 completo el 22 dic.; piso 4 completo fuera de la contención según MTD (cerca del 70 % del total al 21 dic.). El pasillo oeste del piso 21 sigue siendo prioridad por el resultado Categoría 3.",
    quantity="4 of 20 floors reported complete", source="SERVPRO field reports; " + SRC_R9, title_es="Retiro de alfombra")
s4 = apply(copy.deepcopy(s3), _c5)
for x in s4:
    if not x["id"].startswith("hr-f"): continue
    st = x["stages"]; st.setdefault("emergency", "upcoming"); st.update(x.pop("_stages", {}))
for snap in (s0, s1, s2, s3):
    for x in snap:
        if x["id"].startswith("hr-f"): x["stages"]["emergency"] = "completed" if (snap is s3 and x["floor"] in ("20", "19", "17", "7", "6", "5", "3")) else "upcoming"
TITLES = {"hr-proposal-a": "Proposal A · additional remediation", "hr-proposal-b": "Proposal B · reconstruction", "hr-priority": "Priority interim intervention", "hr-windows": "West window sealing", "hr-carpet": "Carpet and pad removal",
 "cf-summary": "Air sampling overview", "cf-ph": "Penthouse sampling", "cf-cat3-21": "Category 3 result · Floor 21 West", "cf-cat3-2": "Category 3 result · Floor 2", "cf-cat3-11": "Category 3 result · Floor 11", "cf-meter": "Meter rooms not accessed",
 "cv-system": "Temporary dewatering system (proposed)", "el-alarm": "Fire alarm permit", "el-sprinkler": "Fire sprinkler permit", "el-doors": "Smoke enclosure doors", "el-dampers": "Fire dampers", "el-stairs": "Stair pressurization",
 "el-extension": "ELSS extension request", "el-firewatch": "Fire Watch", "ev-permit": "Elevator repair permit", "ev-shutdown": "Freight elevator shutdown", "ot-guardrails": "Stairway guardrails", "ot-parking": "Parking lot lighting",
 "ot-lighting": "Hallway lighting", "ot-chiller": "Chiller pump replacement", "ot-boiler": "Boiler #2 replacement", "ot-gym": "Gym / Sauna", "ot-planters": "Planter restoration"}
for snap in (s0, s1, s2, s3, s4):
    for x in snap:
        t = TITLES.get(x["id"]) or (("Class V · " + x["trackerLabel"]) if x.get("trackerLabel") else None)
        if t: x["title"] = t
for prev, cur in ((s0, s1), (s1, s2), (s2, s3), (s3, s4)):
    pb = {x["id"]: x for x in prev}
    for x in cur: x["previousStatus"] = pb[x["id"]]["currentStatus"] if x["id"] in pb else ""
out = {
    "schemaVersion": 1, "generatedAt": "2026-12-28",
    "record": {k: v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "hallway-report.json"), encoding="utf-8"))["report"].items() if k in ("title", "rev", "sheets", "revisionDate", "viewUrl", "floorPages", "revisions")},
    "hallwayTotals": _HP["totals"],
    "notes": "Single source for the Environmental Digital Twin layer in reconstruction.html. Hallway names follow Coastal's report (West, North, South). They are drawn on the existing Relats corridor model as: West = Wing A west arm, North = Wing A north arm, South = Wing B arm. Status through Dec 23 follows MTD's Hallway Water Damage Baseline Rev 9.",
    "statuses": {"completed": {"label": "Completed", "color": "#2e9e6b"}, "in_progress": {"label": "In progress", "color": "#2f7fd6"}, "pending_review": {"label": "Pending approval / review", "color": "#e0a021"}, "critical": {"label": "Critical attention / blocked", "color": "#d64545"}, "upcoming": {"label": "Upcoming / not started", "color": "#c5cbd1"}, "reported": {"label": "Reported by contractor · Coastal confirmation pending", "color": "#4b5fa8"}, "temp_clear": {"label": "Temporary clearance (Coastal)", "color": "#17a398"}, "finding": {"label": "Environmental finding", "color": "#8b5cf6"}},
    "building": {"floors": FLOORS, "armMap": {"W": "left", "N": "spine", "S": "right", "E": "right"}, "armNames": {"left": "West hallway · Wing A", "spine": "North hallway · Wing A", "right": "South hallway · Wing B"}},
    "stageOrder": ["emergency", "containment", "carpet", "drywall", "cleaning", "testing", "reconstruction"],
    "stageLabels": {"emergency": "Emergency cleaning", "containment": "Containment", "carpet": "Carpet removal", "drywall": "Drywall removal", "cleaning": "Environmental cleaning", "testing": "Coastal testing", "reconstruction": "Reconstruction"},
    "snapshots": [{"id": "2026-12-09", "label": "Dec 9", "title": "Coastal report received", "activities": s0}, {"id": "2026-12-11", "label": "Dec 11", "title": "Dec 11 update", "activities": s1}, {"id": "2026-12-14", "label": "Dec 14", "title": "Previous verified update", "activities": s2}, {"id": "2026-12-18", "label": "Dec 18", "title": "Dec 18 update", "activities": s3}, {"id": "2026-12-25", "label": "Dec 25", "title": "Current", "activities": s4, "dataAsOf": _ASOF}],
}
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "project-state.json")
from pathlib import Path
out["report"] = json.loads((Path(p).parent / "coastal-summary.json").read_text())
assert set(out["report"]["pages"]) == set(FLOORS)
assert sum(len(a) for a in out["report"]["air"].values()) == out["report"]["elevated"]
json.dump(out, open(p, "w"), indent=1, ensure_ascii=False)
print("activities per snapshot:", [len(s["activities"]) for s in out["snapshots"]], "-> data/project-state.json")
