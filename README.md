# Police Examination Previous Year Question Papers (PYQ) Practice Portal

An official-grade Computer Based Test (CBT) web application built specifically for candidates preparing for **Andhra Pradesh (APSLPRB)** and **Telangana (TSLPRB)** Police examinations (Police Constable & Sub-Inspector).

---

## 🌟 Key Features

1. **Clean Starting Page**:
   - Prominently showcases **Previous Year Questions of Police Examination**.
   - Interactive State Cards for **Andhra Pradesh (AP)** and **Telangana (TS)** with official emblems and badges.
   - Selecting AP displays the featured **Previous Year Question Papers Set A 2023** (Preliminary Written Test for SCT PC Civil & APSP).
   - Selecting TS displays the Telangana Police exam section with model sets and custom paper integration.

2. **Full Official 200 Questions (AP 2023 Set A)**:
   - Contains all **200 official questions** extracted directly from the official question paper booklet (`Set-A_2023_QP.pdf`).
   - Mapped with 100% accuracy to the **official Master Answer Key** (`Set-A_2023_AP.pdf`).
   - Bilingual Telugu Anu font artifacts cleanly converted to clear English questions.
   - Includes full reading comprehension passages (e.g. pimlico road passage for Q26–30), logical deduction directions (Q73–75), and the circuit diagram for Physics Q82.
   - Categorized into standard syllabus sections: English, Arithmetic, Reasoning & Mental Ability, General Science, History & Culture, Geography, Indian Polity & Economy, and Current Affairs.

3. **Authentic CBT Exam Interface**:
   - **One question at a time**: Displays question, options (1, 2, 3, 4), and diagrams.
   - **No instant feedback**: Candidates **do not** see whether their answer is correct or wrong while taking the test, ensuring genuine exam practice.
   - **Live Countdown Timer**: 3-hour timer (180 minutes) with warning pulse when time is running low. Auto-submits on timeout.
   - **Option Controls**: Clear Selection, Save & Next, Previous, Next.
   - **Mark for Review**: Flag questions for later review and jump back anytime.
   - **200 Question Palette**: Color-coded question grid (Answered, Not Answered, Not Visited, Marked for Review, Answered & Marked for Review) with instant jumping.
   - **Subject Filter Pills**: Jump directly to sections like Arithmetic, Reasoning, General Studies, etc.
   - **Keyboard Shortcuts**: Left/Right arrows for Previous/Next, keys 1/2/3/4 to select options, `M` to mark for review, `C` to clear selection.

4. **Detailed Scorecard & Performance Analytics**:
   - **Marks Obtained out of 200**: Evaluated strictly against the official answer key (+1 per correct, 0 negative marks as per official AP guidelines).
   - Summary statistics: Correct answers count, Wrong answers count, Unattempted count, Accuracy %, Time taken.
   - Section-wise performance breakdown with visual progress bars.
   - **Detailed Question Review**: Review each question with official correct answer highlighted in Green and candidate's chosen answer shown in Red (if wrong) or Green (if correct).
   - Filter review by: All, Correct, Wrong, Unattempted, Marked for Review.

5. **White & Dark Themes**:
   - Light (white) and Dark theme toggle icon on the top right corner.
   - Automatically saves and restores theme preferences across sessions using `localStorage`.

---

## 🚀 How to Run

### Method 1: Direct File Opening (No Installation Required)
Simply double-click `index.html` in your file explorer. It will open in any modern browser (Chrome, Edge, Firefox, Brave) and works completely offline.

### Method 2: Local Web Server
Double-click `start_server.bat` or run:
```bash
python -m http.server 8080
```
Then navigate to `http://localhost:8080` in your web browser.

---

## 📁 Project Structure

```
c:\Raghu\Police\
├── index.html                       # Main single page application
├── css\
│   └── styles.css                   # Styles for Light and Dark themes, CBT layout, responsive design
├── js\
│   ├── app.js                       # Test engine, timer, scoring, palette, review system
│   ├── questions-ap-2023-set-a.js   # Embedded full 200 questions dataset with official answer key
│   └── questions-ts-2022-preview.js # TS Police practice model set
├── data\
│   └── ap_pc_2023_set_a.json        # Raw JSON dataset of all 200 AP 2023 questions
├── images\
│   └── q82_circuit.png              # Circuit diagram for Question 82
├── AP PYQ's\
│   ├── Set-A_2023_QP.pdf            # Source official question booklet
│   └── Set-A_2023_AP.pdf            # Source official preliminary key
├── start_server.bat                 # One-click launcher script
└── README.md                        # Documentation
```

