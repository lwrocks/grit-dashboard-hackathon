# GRIT Accountability Map: demo script

About 4 minutes. Five stops: national, Gauteng, Station 014, the evidence pack, then the analyst view.

Every number below is what the app shows with the committed sample data. The data and the clock are fixed, so the numbers are the same on every run.

## Before you start

1. Run `npm install` once, then `npm run demo`. This builds and starts the production version at http://localhost:3000. It is faster and steadier than dev mode.
2. Open http://localhost:3000/caseworker in a fresh tab. Set browser zoom to 100% and make the window at least 1280px wide so the three columns sit side by side.
3. Check the base map has loaded. It needs internet for the map tiles. If you are offline, see "If something goes wrong" below.
4. Refresh once before you go on stage. "Assign to me" only remembers clicks until a refresh.

Optional: bookmark the five links in the "Shortcut links" section at the end, in case you need to jump.

## The script

### 1. National view (about 45 seconds)

**On screen:** http://localhost:3000/caseworker

**Say:**
> "When a police station sends a survivor home, or a clinic refuses PEP, that failure usually goes nowhere. GRIT collects these reports through WhatsApp, USSD and voice notes. This map shows where services are failing.
>
> Every circle is a facility, a police station, clinic or court. It is never a survivor. We do not store where survivors are.
>
> Colour shows the failure level compared with similar facilities, so a busy station is not flagged just for being busy. Size shows the number of reports."

**Point out:**
- The "Sample data" badge. Everything here is made up. Facility names are codes like Station 014.
- KPI row: **188 reports** in the last 90 days. The most common failure is **"Told to come back later"**, in **61** of them.
- The **Act now** queue on the left: survivors who asked for help and may still need a forensic exam or PEP, which work best within 72 hours. The top case, R-2291, has **about 18 hours left**.

### 2. Zoom into Gauteng (about 30 seconds)

**Click:** the **Province** dropdown at the top right, then **Gauteng**.

**Say:**
> "Let's look at Gauteng. The map zooms in, the numbers update, and the Act now queue only shows Gauteng cases."

**Point out:**
- **75 reports** in Gauteng. Station 014 has the highest failure level: **High, 3.8 times a typical police station**.
- The "Showing" buttons at the top read South Africa › Gauteng. You can click back up at any time.

### 3. Station 014 (about 60 seconds)

**Click:** **Station 014** in the panel list on the right. Or click its large dark circle near Johannesburg.

**Say:**
> "Station 014 had **42 reports** in the last 90 days, down from 48 the 90 days before.
>
> The pattern is clear: survivors are told to come back later, often when they need a forensic exam the same day. That came up in 13 of the last 27 reports here, and most were made in isiZulu.
>
> Here is one survivor's words, redacted, shared only because they agreed to it."

**Point out:**
- **What went wrong:** "Told to come back later" leads with **22**.
- The **hatched bar** marked **"<5"**. Any count under 5 is hidden, everywhere in the app, so no one can be singled out.
- **21** survivors here agreed their report can support a legal case.
- "Pattern spotted" is honestly labelled. In this demo a simple rule finds it. In the real tool, AI flags patterns and a caseworker checks them.

### 4. Evidence pack (about 30 seconds)

**Click:** **Open evidence pack** at the bottom of the panel.

**Say:**
> "This is what GRIT takes into a meeting with station management, or to lawyers. It is ready to print or save as a PDF.
>
> It only includes quotes from survivors who agreed to both quoting and legal use. There are no names, phone numbers, report IDs or exact dates."

**Point out:**
- The timeline at the bottom: **GRIT training on 18 August**, then a follow-up meeting in October.

**Click:** **Back to the map**.

### 5. Analyst view (about 60 seconds)

**Click:** **Analyst view** at the top right.

**Say:**
> "Analysts and partners see a different view. Same map, but aggregates only. No individual reports, no quotes, no contact details. That split is enforced in the code, not just by a rule people have to remember."

**Scroll to "Did training work?"**

> "So did training work? Across the two trained stations, reports dropped from **7.5 to 4.1 a week** in the 8 weeks after training. At Station 014 alone, from **4.9 to 2.5**.
>
> Fewer reports can also mean people stopped reporting, so we read this alongside what caseworkers hear. But this is the evidence GRIT needs to argue for more training, or for policy change where training is not enough."

**Optional, if you have time:** click **Clinic 031** on the map (Durban). Its top failures are being refused PEP or ARVs and being refused over papers or nationality. Under "Who reported", **63%** of its reports came from foreign nationals. That is a case for strategic litigation, not training.

**Close with:**
> "Facilities, not people. Small numbers hidden. Evidence that turns individual reports into change."

## Questions you might get

**Why not show where survivors are?**
Survivor locations could put people in danger. Facilities are public places, and they are where the failure happened. The circles mark the town, not even the exact building.

**What does "<5" mean?**
Any count from 1 to 4 shows as "<5". If a map said "1 report from a foreign national at Clinic 340", that person could be identified. Charts use one fixed hatched height for these, so bar length does not give the number away either.

**What is the "failure level"?**
Reports at a facility compared with the median for the same type of facility, police against police, clinics against clinics. High means twice as many or more. With fewer than 5 reports, a facility is not rated.

**How do you stop analysts seeing sensitive data?**
Two data tiers. Raw reports, with free text and contact details, stay in Tier 1 for caseworkers. Analysts only get Tier 2: no free text, no contact details, dates rounded to the week. The code will not compile if someone passes a raw report to an analyst screen, and a check fails if analyst code imports the raw data.

**Is the AI real?**
Not in this demo. The "Pattern spotted" box uses a simple rule and says so. In the full design, AI classifies and translates reports and flags patterns, and caseworkers review its work.

**Where does the data come from?**
A seed script generates about 400 synthetic reports across 14 facilities in all 9 provinces. My teammates are building the reporting flow on WhatsApp, USSD and Zuzi, which writes to the same data shape.

## If something goes wrong

- **The base map is blank or says it could not load:** the tiles need internet. The circles still appear and still work, and so do the panel, the facility list and the province dropdown. Say "the base map needs a connection" and carry on.
- **Map says "Worker failed to load":** the map worker file was not copied. Stop the server and run `npm run demo` again. It copies the file before building.
- **Gauteng circles overlap at national zoom:** use the Province dropdown or the facility list in the panel instead of clicking the circles.
- **Lost your place:** use the shortcut links below.

## Shortcut links

1. National: http://localhost:3000/caseworker
2. Gauteng: http://localhost:3000/caseworker?province=gauteng
3. Station 014: http://localhost:3000/caseworker?facility=saps-014
4. Evidence pack: http://localhost:3000/caseworker/evidence/saps-014
5. Analyst view, Station 014: http://localhost:3000/analyst?facility=saps-014
6. Optional, Clinic 031: http://localhost:3000/analyst?facility=clinic-031
