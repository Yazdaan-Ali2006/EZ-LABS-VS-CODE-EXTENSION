<p align="center">
  <img src="assets/banner.svg" alt="EZ Labs banner" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/VS%20Code-1.80%2B-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white" alt="VS Code">
  <img src="https://img.shields.io/badge/version-1.3.2-4F46E5?style=for-the-badge" alt="Version">
  <img src="https://img.shields.io/badge/languages-9-06B6D4?style=for-the-badge" alt="9 languages">
  <img src="https://img.shields.io/badge/output-PDF-EF4444?style=for-the-badge" alt="PDF">
  <img src="https://img.shields.io/badge/made%20by-Yazdaan%20Ali%20Mirza-22C55E?style=for-the-badge" alt="Made by Yazdaan Ali Mirza">
</p>

<p align="center">
  <b>Upload your lab sheet. Write the code. Click Run. Get a finished, submission-ready PDF.</b><br>
  <sub>No screenshots. No copy-paste. No Word.</sub>
</p>

<p align="center">
  <a href="#-what-is-ez-labs">About</a> •
  <a href="#-see-it-in-action">Demo</a> •
  <a href="#-features">Features</a> •
  <a href="#-supported-languages">Languages</a> •
  <a href="#-installation">Install</a> •
  <a href="#-quick-start">Quick start</a> •
  <a href="#-faq">FAQ</a>
</p>

---

## ✨ What is EZ Labs?

**Created by Yazdaan Ali Mirza**, a computer engineering student at NED University of Engineering and Technology, Karachi.

Every lab, the same boring job: copy each question into Word, paste your code, take a screenshot of the output, fix the spacing, export a PDF. **EZ Labs does all of that for you, inside VS Code.**

1. You give it the lab exercise PDF.
2. It finds every question and makes one file per question (`q1.cpp`, `q2.cpp`, ...).
3. You write the code and press **Run**. The **real output** is saved automatically.
4. You press **Report**. You get a clean PDF with every question, your code (dark VS Code style) and its output.

> 💡 The output in the report is **never faked**. It is exactly what your program printed when you ran it.

---

## 🎬 See it in action

<p align="center">
  <img src="assets/demo.svg" alt="EZ Labs terminal demo" width="85%">
</p>

## 🧭 The whole workflow

<p align="center">
  <img src="assets/workflow.svg" alt="EZ Labs workflow" width="100%">
</p>

---

## 🌟 Features

| | |
|---|---|
| 📥 **Reads your lab PDF** | Finds Question 1, 2, 3... (also `Q1:`, `Task 1`, `Exercise 1`, `Problem 1`) and keeps the original wording. Wrapped lines are joined neatly and sub-parts like `a)` / `i.` stay on their own lines. |
| 🧠 **Detects the language** | Reads the sheet and picks C++, Java, Python and so on by itself. If the sheet does not say, it asks you once. |
| 🗂 **One file per question** | `q1.cpp`, `q2.py`, `q3.java`... Switching questions never overwrites other code. |
| ▶️ **Real Run button** | Compiles and runs your program in a VS Code terminal. `cin`, `input()`, `Scanner` all work. A 60 second limit stops infinite loops. |
| 📸 **Automatic output capture** | The exact output (including what you typed) is saved when the program finishes. |
| 📝 **Text-answer questions** | Algorithm or theory questions get a `qN.txt` file and an **Answer** section in the PDF instead of code. |
| 🎨 **Beautiful PDF** | Dark VS Code style code blocks with syntax colours, black terminal-style output, Times New Roman text, page numbers, and bold question labels. |
| 🏷 **Smart heading** | If your lab sheet has a title like *LAB 3 EXERCISE SHEET*, it becomes the main heading. If not, no heading is added. |
| 🪶 **Tiny files** | Max compression, no images and no embedded fonts. A 2-page report with code and output is about **4 KB**. |
| 📦 **ZIP export** | Export all your source files in one ZIP. |
| 🧩 **Beginner friendly** | Every language comes with ready-made boilerplate, like `#include <iostream>` and `main()` for C++. |

---

## 💻 Supported languages

| Language | File | Boilerplate | Needs installed | Status |
|---|---|---|---|---|
| **C++** | `q1.cpp` | `#include <iostream>`, `main()` | `g++` (MinGW) | ✅ Tested |
| **C** | `q1.c` | `stdio.h`, `stdlib.h`, `main()` | `gcc` | ✅ Tested |
| **Python** | `q1.py` | `def main()` + `__main__` guard | `python` | ✅ Tested |
| **JavaScript** | `q1.js` | `readline` setup, `main()` | `node` | ✅ Tested |
| **Java** | `q1.java` | `Scanner`, `public class Main` | JDK (`javac`, `java`) | 🧪 Experimental |
| **Go** | `q1.go` | `package main`, `fmt` | `go` | 🧪 Experimental |
| **Rust** | `q1.rs` | `use std::io`, `fn main()` | `rustc` | 🧪 Experimental |
| **PHP** | `q1.php` | `<?php`, `main()` | `php` | 🧪 Experimental |
| **Ruby** | `q1.rb` | `def main` | `ruby` | 🧪 Experimental |

<sub>🧪 Experimental = the code is written but has not been tested on every machine yet. Please open an issue if something breaks.</sub>

---

## 📄 What the report looks like

<p align="center">
  <img src="assets/report-preview.png" alt="Sample report preview" width="95%">
</p>

- The **lab heading** on top (only if your sheet has one)
- **Bold question label** (`Q1:`), then the question exactly as written
- **Source Code** in a dark VS Code style block, with colours
- **Program Output** in a black terminal-style box
- **Text questions** show an **Answer** section
- Questions flow one after another, so there are no big empty gaps
- Page numbers at the bottom

> The PDF contains no author name and no watermark. It is ready to submit.

---

## 🤖 Optional: auto-write text answers (experimental)

For algorithm or theory questions, EZ Labs can write a first draft for you using the Claude API.

1. Get an API key from [console.anthropic.com](https://console.anthropic.com).
2. In VS Code open **Settings** and search for `lab.apiKey`. Paste your key.
3. Open a text question. If `qN.txt` is empty, the draft is written automatically. Always read and edit it before you submit.

Without a key, everything else still works. You just type the answer yourself.

---

## 📦 Installation

### Option A: install the `.vsix` (easiest)

1. Download `ez-labs-x.x.x.vsix` from the **[Releases](../../releases)** page.
2. In VS Code open **Extensions** (`Ctrl+Shift+X`).
3. Click the `...` menu, then **Install from VSIX...** and pick the file.
4. Close and reopen VS Code.

### Option B: run from source

```bash
git clone https://github.com/YOUR-USERNAME/ez-labs.git
cd ez-labs
npm install
# press F5 in VS Code to launch a test window, or build a package:
npx @vscode/vsce package
```

Needs Node.js 18 or newer.

---

## 🚀 Quick start

1. Press `Ctrl+Shift+P` and run **Lab: Create New Lab Session**.
2. Choose your lab exercise PDF.
3. Click the **EZ Labs** icon in the left bar and pick **Question 1**.
4. Write your code and press **▶ Run** (top right, or the status bar).
5. When the output looks right, press **✔ Complete**.
6. Repeat for the other questions.
7. Press **Report** in the status bar and save your PDF. Done!

Try it with the files in the [`samples`](samples) folder.

---

## ⌨️ Commands

Press `Ctrl+Shift+P` and type `Lab:`

| Command | What it does |
|---|---|
| **Lab: Create New Lab Session** | Pick a lab PDF and set everything up |
| **Lab: Run Code** | Compile and run the current question, and save its output |
| **Lab: Mark Question Complete** | Mark the question as done |
| **Lab: Generate Final Lab Report** | Create the PDF |
| **Lab: Student Details / Settings** | Set or clear the main heading of the PDF |
| **Lab: Edit Question Text / Add / Reorder** | Fix questions that were split wrongly |
| **Lab: Switch Question Type (Code / Text Answer)** | Change a question between code and text |
| **Lab: Change Programming Language** | Change the language of the session |
| **Lab: Auto-Write Answer for This Question** | Draft a text answer (needs an API key) |
| **Lab: Auto-Write All Text Answers** | Draft every text answer (needs an API key) |
| **Lab: Export All .cpp as ZIP** | Save your source files in a ZIP |
| **Lab: About EZ Labs** | Show credits |

---

## 🗂 What gets created

Each lab session gets its own folder inside `LabReports` in your user folder (for example `C:\Users\you\LabReports`):

```
LabReports/
└── Lab3_Exercise_Sheet_12345/
    ├── lab.pdf            ← your original sheet
    ├── session.json       ← questions, language, status
    ├── questions.json     ← editable question text
    ├── q1.cpp             ← code for question 1
    ├── q2.cpp
    ├── q3.txt             ← text answer for question 3
    └── records/
        ├── q1.json        ← captured output of question 1
        └── q2.json
```

Your work is saved on your own computer. Nothing is uploaded anywhere.

---

## ❓ FAQ

<details>
<summary><b>Where does the output in the report come from?</b></summary>
From your program, when you click Run. It includes the prompts and the values you typed. The report never makes up output.
</details>

<details>
<summary><b>My questions were split wrongly. What now?</b></summary>
Run <b>Lab: Edit Question Text / Add / Reorder</b>, fix the text in <code>questions.json</code> and save.
</details>

<details>
<summary><b>It picked the wrong language.</b></summary>
Run <b>Lab: Change Programming Language</b>.
</details>

<details>
<summary><b>A question needs an explanation, not code.</b></summary>
EZ Labs treats questions without words like <i>code, program, implement, run, output</i> as text questions. If it guessed wrong, use <b>Lab: Switch Question Type</b>.
</details>

<details>
<summary><b>"g++ not found" (or another compiler).</b></summary>
Install the compiler and add it to your <code>PATH</code>, then restart VS Code. Check with <code>g++ --version</code>.
</details>

<details>
<summary><b>The Complete button says to run the program first.</b></summary>
Use EZ Labs' own <b>Run</b> button (status bar or top right of the editor), not another extension's run button. Only EZ Labs saves the output.
</details>

<details>
<summary><b>Does it work with Urdu or other non-English text in the lab sheet?</b></summary>
Plain English and Latin characters work best. Other scripts may show as <code>?</code> in the PDF for now.
</details>

---

## 🗺 Roadmap

- [x] PDF to questions, one file per question
- [x] Real output capture
- [x] Dark VS Code style PDF report
- [x] 9 programming languages with auto-detection
- [x] Text-answer questions
- [ ] More languages (C#, Kotlin, TypeScript)
- [ ] Better support for non-English lab sheets
- [ ] Optional cover page
- [ ] Light theme report

---

## 👤 Author

<p align="center">
  <img src="assets/icon.png" width="90" alt="EZ Labs icon"><br>
  <b>Created by Yazdaan Ali Mirza</b><br>
  Computer & Information Systems Engineering, NED University of Engineering and Technology, Karachi<br><br>
  <a href="https://github.com/YOUR-USERNAME"><img src="https://img.shields.io/badge/GitHub-Yazdaan-Ali2006-181717?style=for-the-badge&logo=github" alt="GitHub"></a>
</p>

## 📜 License

Copyright (c) 2026 Yazdaan Ali Mirza. See [LICENSE.txt](LICENSE.txt). Free for personal and educational use. Please keep the credit.

<p align="center"><sub>Made with ☕ and a lot of lab deadlines.</sub></p>
