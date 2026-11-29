# أُسُس (Usus) Platform

An Arabic-first educational platform with two domains: mathematics worksheet generation (Grades K–5) and reading comprehension training (3 proficiency levels).

## Pedagogical Foundation

The mathematics curriculum is built on the **See–Group–Count perception ladder** (ADR-0015, Constitution §0):

| Rung     | Child action                                     | Prompt opens with         |
| -------- | ------------------------------------------------ | ------------------------- |
| Perceive | See, compare, spot extras without counting       | `انظر`                    |
| Group    | Anchor to 5 or 10, decompose sub-groups visually | `انظر`                    |
| Count    | Count items and write a number                   | `عدّ` or `انظر...ثم اكتب` |

Child-facing text names items by what the child sees: **قطع** (pieces), **صور** (pictures), **أقراص** (discs). The abstract term **عناصر** (elements) is teacher-facing only.

## Language

### Mathematics Curriculum

**Perception Ladder**:
The three-rung progression of how a child engages with a Visual Model: Perceive (see and compare without counting), Group (anchor to a benchmark like 5 or 10 and read the structure), Count (count items and write a number). The rung determines the opening imperative of the child-facing prompt (Constitution §0.2 and §9.7).
_Avoid_: cognitive ladder, thinking steps, مستويات التفكير

**Extras**:
The items in the larger group of a 1-to-1 comparison that have no match in the smaller group (القطع الإضافية). The child identifies Extras perceptually by seeing what sticks out beyond the aligned pairs, not by counting both groups.
_Avoid_: remainder, الباقي, المتبقّي (in comparison context), عناصر إضافية

**Items (child-facing)**:
The concrete objects a child sees and manipulates in a Visual Model or Exercise (قطع، صور، أشياء، أقراص). In child-facing prompts, refer to items by their visible kind (القطع، الصور، الأقراص) or use a demonstrative (ما في كل صفّ، ما في كل لوحة).
_Avoid_: عناصر, عنصر (in child-facing text — these are permitted in teacher-facing Teacher Notes)

**Grade**:
One of the six school grade bands from Kindergarten (K) through Grade 5.
_Avoid_: Level, year, stage

**Unit**:
A thematic grouping of consecutive lessons within a grade (12 units per grade).
_Avoid_: Chapter, module, topic

**Lesson**:
A single curriculum topic within a grade (numbered 1–135 per grade) defined by its learning description, standards, and prerequisites.
_Avoid_: Skill, lecture, session

**Standard**:
An alphanumeric curriculum code (e.g., `K.CC.3`) identifying a specific mathematical learning objective.
_Avoid_: Competency, outcome, benchmark

**Prerequisite**:
An earlier lesson (within the same grade or a prior grade) whose concepts a student should know before starting a given lesson—supporting both compound prerequisites (`,`) and alternative prerequisite paths (`○`)—from which a worksheet's warm-up exercises are drawn.
_Avoid_: Dependency, prior skill

**Teacher Notes**:
Pedagogical guidance and delivery context for the teacher (including co-presentation and enrichment notes) shown in the application but excluded from printable worksheets.
_Avoid_: Lesson plan, teacher guide

**Grade Hub**:
The intermediate screen at `/math` presenting all six grades as a visually rich card grid, serving as the entry point into the Teacher Studio for a specific grade.
_Avoid_: Grade selector, grade picker, grade menu

**Teacher Studio**:
The per-grade workspace where a teacher chooses a Lesson, tunes how its Worksheet is generated, and previews, prints, or exports it. It is entered from the Grade Hub and scoped to one Grade.
_Avoid_: Studio, worksheet editor, generator, builder

### Mathematics Worksheet Structure & Generation

**Worksheet**:
A printable, lesson-specific A4 document in Arabic containing student exercises organized into sections.
_Avoid_: Handout, test, quiz, assignment

**Answer Key**:
A companion printable A4 document paired with a specific worksheet seed, rendered as a mirrored visual overlay of the worksheet with solved visual models, completed answers, and strategy hints.
_Avoid_: Solution sheet, marking guide

**Seed**:
A short deterministic code identifying a specific randomized instance of a worksheet and its matching answer key.
_Avoid_: Version ID, random token, instance ID

**Lesson Blueprint**:
The per-lesson specification defining which exercise archetypes, visual models, number ranges, and difficulty constraints make up a lesson's worksheet.
_Avoid_: Generation template, lesson config, schema

**Exercise Archetype**:
A reusable problem pattern (such as count-and-match, frame modeling, number bond decomposition, or vertical algorithm) parameterized by a lesson blueprint to produce exercises.
_Avoid_: Question type, widget, generator class

**Section**:
One of the three canonical exercise groupings within a worksheet: Warm-Up (`تهيئة`), Practice (`تدرّب`), and Challenge & Assessment (`تحدٍّ وتقييم`).
_Avoid_: Part, block, page region

**Exercise**:
A single mathematical problem or activity within a section of a worksheet.
_Avoid_: Question, item, task, prompt

**Answer Slot**:
The standardized writing target for a student response: a 48×48 px square for a single number or a 32×160 px line for a short written explanation. A `؟` appears only when the slot represents an unknown value inside a mathematical model; reproduction/tracing boxes and free-response lines stay blank.
_Avoid_: Answer box, blank, placeholder, input field

**Difficulty Level**:
One of three tiers—Easy, Intermediate, or Advanced—expressing the cognitive demand that holds across a whole worksheet.
_Avoid_: Grade level, complexity tier, skill level, difficulty mode

**Difficulty Mode**:
The worksheet-wide policy for distributing difficulty: either **Scaffolded**, where demand ramps across the three Sections, or a single Difficulty Level held throughout. A worksheet is generated under exactly one Difficulty Mode, so Scaffolded and the three Difficulty Levels are mutually exclusive choices.
_Avoid_: Difficulty setting, difficulty type, level mode, mixed difficulty

**Visual Model**:
A richly styled SVG mathematical diagram, manipulative illustration, or icon set used within an exercise to represent quantities, shapes, and relationships pictorially (such as five/ten frames, snap cubes, tally marks, 2D/3D shapes, coins, dice, number bonds, arrays, or bar models).
_Avoid_: Clip art, plain wireframe, static image

**Strategy Hint**:
A short prompt accompanying an exercise or solution that guides the student's mathematical reasoning (e.g., "make ١٠ first").
_Avoid_: Tip, clue, help text

**Part**:
One of the smaller quantities (الجزء) that together make up a Total; in addition, each quantity being joined is a Part; in subtraction, both the quantity taken away and the quantity left are Parts.
_Avoid_: Addend, subtrahend, piece, group

**Total**:
The whole quantity (الكلّ) formed by joining Parts; in addition, the result is the Total; in subtraction, the Total is the quantity you start with.
_Avoid_: Sum, minuend, whole, answer, result, المجموع, الناتج

**Missing Part**:
The Part of a Number Bond or Equation whose value is unknown and which the student must find (الجزء الناقص); in subtraction, it is the Part that is left, asked of the child as `كم بقي؟`.
_Avoid_: الجزء المفقود, Difference, الفرق, الباقي, Blank, hidden number, unknown addend

**Take Away**:
Subtraction (الطرح) understood as removing a known Part from a Total to find the Missing Part that is left, written with the minus sign `−`.
_Avoid_: Minus (as the name of the operation), deduct, difference, الفرق

**Take-Apart**:
Decomposing a known Total into two Parts (تفكيك الكلّ) to answer how many could be in each Part (`كم في كل جزء؟`); when neither Part is fixed by a model, any pair of Parts that sums to the Total is valid.
_Avoid_: Break-apart problem, partition problem, تقسيم

**Shift 1**:
The systematic decomposition strategy (إزاحة ١) that finds every Number Bond for a Total by starting with `(Total, 0)` on the right and shifting `١` from the first Part to the second Part at each step until `(0, Total)`.
_Avoid_: Commutative list, fact list, جدول التفكيك

**Learning Problem**:
An explicit, decontextualized word problem (المسألة التعليمية) that names the Parts, Total, or action directly with cubes, shapes, or numbers so the student practices the problem structure without interpreting a narrative context.
_Avoid_: Bare problem, drill problem, تمرين مجرّد

**Story Problem**:
A short narrative word problem (المسألة القصصية) set in a real-world scene that the student interprets into Parts and a Total (add-to, put-together, take-from, or take-apart), while child-facing models still label only `الجزء` and `الكلّ`.
_Avoid_: Word story, narrative problem, البداية / التغيير / النتيجة (in child-facing text)

**Cross Off**:
Marking the items of a Visual Model that are taken away with an X (اشطب), leaving them visible under the X so they can still be counted.
_Avoid_: Strike out, erase, remove, delete

**Number Bond**:
A Visual Model showing the relationship between one Total and its two Parts: the Total circle on top, joined to two Part circles below, with the first Part on the right.
_Avoid_: Part-part-whole diagram, cherry model, fact family

**Equation**:
Two sides joined by an equal sign (معادلة), stating that both sides have the same value; an Equation can be judged true or false.
_Avoid_: Number sentence, fact, sum

**Expression**:
Parts joined by an operation sign with no equal sign (تعبير), such as `٣ + ٢`.
_Avoid_: Problem, fact, equation

**Balance Scale**:
A Visual Model of a two-pan scale whose tilt shows whether two sides of an Equation have the same value.
_Avoid_: Teeter-totter, seesaw

**Picture Graph**:
A Visual Model showing quantities by repeating one icon for each item in a category (التمثيل البياني بالصور). In Grade K it is read right to left, either by counting filled cells or by drawing missing icons so the graph matches a Count Table.
_Avoid_: pictograph, chart, bar chart

**Count Table**:
A small data table (جدول العدّ) listing each Picture Graph category and its count, used as given data for drawing or checking the matching graph.
_Avoid_: data table, tally table, answer table

**Tally Marks**:
A Visual Model recording a quantity as upright strokes grouped in fives, where the fifth stroke crosses the preceding four (علامات العدّ).
_Avoid_: إشارات العدّ, Hash marks, counting strokes, sticks

**Dice Pattern**:
A Visual Model showing a quantity as the fixed arrangement of pips on a die face, meant to be recognised at a glance rather than counted (نقاط النرد). Perception mode: `perceive`.
_Avoid_: أنماط النرد, ترتيبات نقاط النرد, Dot pattern, die face, pip layout

**Snap Cubes**:
A Visual Model showing a quantity as a train or tower of unit cubes joined flush face to face, where the connector is visible only at a free end of the run so nothing protrudes between cubes to be miscounted (المكعبات المتداخلة).
_Avoid_: Unifix cubes, linking cubes, blocks

**Subitize Grouping**:
A visual decomposition of an object quantity into instantly recognisable sub-groups (e.g., 5 = 3 + 2) rendered with dashed-border containers, enabling students to perceive total quantity without counting one by one. Perception mode: `group`.
_Avoid_: Cluster, chunk, partition

**Ten Frame**:
A 2×5 rectangular grid of 10 equal cells (لوحة العشرة) used to model quantities 0 to 10 by anchoring at 5: filling the top row of 5 cells right to left first, then filling the bottom row right to left. Perception mode: `group` when used for subitizing (the child reads the full top row as 5 and adds what is below), `count` when used for count-and-trace. In comparison exercises, the child compares two Ten Frames by noticing which has more empty cells (الخانات الفارغة), not by counting filled cells one by one.
_Avoid_: جدول العشرة, شبكة العشرة

**Paper Clip Unit**:
An informal unit of length (مشبك الورق) placed end to end along an object with no gaps or overlaps to measure a bar's length or a shape's perimeter.
_Avoid_: سنتيمتر, مسطرة

**Side**:
A straight line segment (الضلع) that forms part of the boundary of a flat 2D shape.
_Avoid_: حافّة, خطّ, وجه

**Perimeter**:
The total distance around the outside of a flat 2D shape (المحيط), found in Grade K by counting its sides or the paper clips placed end to end along all its sides.
_Avoid_: المساحة, الحجم

**Numtanga**:
A triangular-pyramid grid puzzle (نمتنغا) where each cell above holds the sum of the two cells below it; blank cells are filled by the student using addition facts.
_Avoid_: addition pyramid, math triangle, هرم الجمع

**Turnaround Pair**:
Two Number Bonds that share the same Total but have their Parts swapped (الزوج المعكوس), such as (3, 4, 7) and (4, 3, 7), demonstrating that the order of Parts does not change the Total.
_Avoid_: commutative pair, reversed bond, الزوج التبادلي

**Eastern Arabic Numerals**:
The numeral digits `٠١٢٣٤٥٦٧٨٩` used exclusively across the Arabic user interface, worksheets, and answer keys (except inside standard codes and within English curriculum content and English teaching materials, which use Western Arabic numerals per ADR-0001).
_Avoid_: Hindi numerals, Arabic-Indic digits

**Linear Model**:
A Visual Model showing two horizontal rows of objects aligned one-to-one (نموذج المقارنة الخطّي), used for visual comparison of group sizes by 1-to-1 correspondence without counting. Perception mode: `perceive`. The child identifies the group with Extras (القطع الإضافية) perceptually, following the See–Group–Count ladder (Constitution §0.2).
_Avoid_: صفّ المقارنة, comparison chart

**Difference**:
The quantity by which one group exceeds another (الفرق) in a comparison, found by counting the extra objects in the larger group or the missing objects in the smaller group.
_Avoid_: remainder, الباقي, المتبقّي

**Consecutive Numbers**:
Numbers that follow each other in counting order with no gaps (أعداد متتالية), such as ١١، ١٢، ١٣.
_Avoid_: sequential numbers, أعداد متسلسلة

**Teen Number**:
A number from 11 to 19 understood as 10 and some more (عدد عشريني), where the "10" is one full Ten Frame and the "some more" is the ones.
_Avoid_: أعداد المراهقين, two-digit number

**Dot Array**:
A Visual Model showing a quantity as a rectangular grid of dots arranged in rows and columns (مصفوفة النقاط), supporting both complete arrays and near arrays with one incomplete row.
_Avoid_: نمط النقاط, dot pattern, grid

**Base-10 Nickname**:
An explicit place-value reading of a number as groups of ten and leftover ones (اللقب العشري), e.g., ٢٣ is "٢ عشرات و٣ آحاد." Used to build unitizing fluency before formal place-value notation.
_Avoid_: expanded form, الصيغة التحليلية, place-value sentence

**Skip Count**:
Counting forward or backward by a fixed interval such as 2s, 5s, or 10s (العدّ القفزي), e.g., ١٠، ٢٠، ٣٠. Each skip lands on the next multiple of that interval.
_Avoid_: العدّ بالقفز, jump counting, interval counting

**Decade Number**:
A multiple of 10 from 10 to 100 (عدد العقد), e.g., ١٠، ٢٠، ٣٠، … ١٠٠. The targets when skip-counting by 10s and the complement anchors for "how many more make the next 10."
_Avoid_: round number, عدد مدوّر, tens number

### Reading Comprehension

**Reading Level**:
One of three proficiency tiers (Level 1, 2, 3) measuring a student's reading comprehension ability, independent of their school Grade.
_Avoid_: Grade, stage, band

**Story Cycle**:
The atomic unit of instruction in the reading domain — a complete teaching sequence around a single story, spanning two to three sessions of 20–25 minutes each.
_Avoid_: Lesson, unit, module

**Story**:
A single Arabic narrative text within a reading level, classified as standard, free-reading, or transfer-test.
_Avoid_: Passage, text, reading

**Station**:
One of six sequential phases within a story cycle: First Read, Guided Read, QAR Questions, Inductive Grammar, Expression, and Review.
_Avoid_: Step, stage, phase

**QAR (Question-Answer Relationship)**:
A comprehension strategy classifying questions by where the answer lives: direct (in the text), inferential (across clues), or creative (reader + text).
_Avoid_: Bloom's level, question type

**Target Words**:
High-frequency sight words highlighted in a story's training copy to build automatic recognition; highlighting is progressively removed as the student gains fluency.
_Avoid_: Vocabulary list, keyword, focus word

**Scaffold**:
An adjustable support dimension (tashkeel level, target word highlighting, or hint level) that the teacher controls per station and reduces over time following the one-variable-at-a-time rule.
_Avoid_: Help, aid, support level

**Teacher Shield**:
A collapsible reference panel surfacing common pedagogical blind-spot warnings and session-specific tips to prevent teaching anti-patterns.
_Avoid_: Teacher guide, help panel, tips drawer

**Tracking Matrix**:
A per-story one-click observation record capturing assistance level, comprehension depth, and next-step decision, stored locally on the teacher's device.
_Avoid_: Report card, assessment log, gradebook

**Reading Nook**:
A visually distinct, chrome-free view used exclusively for free-reading sessions — no questions, no stepper, no tracking — designed to protect the joy of reading.
_Avoid_: Free reading mode, pleasure mode

**Transfer Test**:
An assessment story cycle using an unseen text with all scaffolds locked off, measuring whether the student can apply learned skills independently.
_Avoid_: Quiz, exam, assessment

**Diagnostic**:
A short questionnaire helping the teacher identify the appropriate starting reading level for a student.
_Avoid_: Placement test, intake assessment

**Inductive Grammar**:
A grammar-discovery approach where the student extracts a grammatical pattern from story examples before it is named — example → observation → label → production.
_Avoid_: Grammar lesson, grammar drill, deductive grammar

**Production Ladder**:
A five-rung progression of expressive output: oral answer → oral sentence → written sentence → connected sentences → alternative scenario.
_Avoid_: Writing levels, output stages

**Tashkeel**:
Arabic vowel and consonant diacritics (التشكيل) applied to student-facing reading texts, questions, answers, and grammar examples as a controllable Scaffold.
_Avoid_: Vocalization marks, vowel signs, harakat (as the umbrella term)

**Text Evidence Snippet**:
An exact, verbatim substring of a Story's text cited by a QAR Question to anchor the student's answer directly in the passage.
_Avoid_: Proof quote, citation, evidence line

### Spoken English Acquisition

**Teaching Card**:
A double-sided A6 printable card (printed 2-up fold-and-cut by default or 4-up duplex on A4), 100% in English, with a text-free illustration and card ID on the front and a compact English teaching prompt plus QR code on the back, used by a proficient teacher in oral interaction with pre-literacy children (ages 3–6).
_Avoid_: Flashcard, vocabulary card (as the umbrella term), worksheet

**Teacher Sheet**:
An A4 companion document (`دليل المعلمة` in Arabic UI, one per Unit, anchored per card) linked from a Teaching Card's QR code, containing American English pronunciation models (IPA and audio links) alongside Arabic pedagogical instructions, TPR guidance, and common-mistake notes.
_Avoid_: Teacher guide (in English), `ورقة المعلمة`, lesson plan, answer key

**Unit Prop Box**:
A Page-1 printable checklist (`صندوق وسائل الوحدة`) on the Teacher Sheet consolidating all physical realia and props needed across a Spoken English Unit.
_Avoid_: Materials list, supply box, prop drawer

**Vocabulary Card**:
A Teaching Card introducing concrete nouns and everyday objects/attributes (such as animals, food, colors, shapes, or numbers) within a spoken dialogue context.
_Avoid_: Word card, flashcard

**Action & Concept Card**:
A Teaching Card targeting verbs, relational concepts, opposite adjectives, or spatial prepositions through physical movement and visual contrast.
_Avoid_: Verb card, concept flashcard

**Situation Card**:
A Teaching Card anchored to a specific real-life setting or daily routine (such as mealtime or bedtime) that bundles its scene-specific functional phrases and prompts.
_Avoid_: Scenario card, roleplay card

**Grammar Pattern Card**:
A Teaching Card focused on practicing a recurring sentence structure or substitution pattern (such as `He is...` / `I want...`) through oral modeling without explicit grammar rules.
_Avoid_: Grammar rule card, drill card

**Conversation Card**:
A Teaching Card dedicated to open multi-turn back-and-forth exchanges and follow-up questions across topics, independent of a single physical routine.
_Avoid_: Dialogue card, situation card

**Master Curriculum Taxonomy**:
The backend classification graph (authored as structured JSON with a Markdown summary) organizing all Vocabulary, Language Structure, and Communication items and their typed relations (`prerequisites`, `linked_structures`, `expands_to`) from which sequenced Units draw.
_Avoid_: Word list, syllabus, scope and sequence

**Acquisition Level**:
One of three sequential proficiency tiers in the Spoken English curriculum—Foundation (`التأسيس والاستيعاب السمعي`), Guided Expression (`التعبير الموجّه وبناء الجملة`), and Spontaneous Conversation (`المحادثة التلقائية والحوار`)—organizing Teaching Cards into ordered Units from zero-English beginner to spontaneous speech.
_Avoid_: Grade, Reading Level, stage

**Support Ladder**:
The three-rung child-response progression (`① GESTURE` → `② WORD` → `③ PHRASE`) on a Teaching Card back (`GROW THE LANGUAGE`) that guides the teacher in accepting any valid communicative attempt from a pre-literacy child and recasting one step up toward the target phrase.
_Avoid_: Grading rubric, assessment scale, response cues

**English Unit**:
A thematic 12-card, 5-session instructional sequence within an Acquisition Level (such as `L1-U1` _Me & My World_), pairing printable Teaching Cards with a Unit Prop Box and a companion Teacher Sheet.
_Avoid_: Lesson, module, chapter

**Curriculum Unit Map**:
The master L1–L3 roadmap defining every English Unit's ID, Acquisition Level, theme, authoring status (`authored` or `planned`), and target Master Curriculum Taxonomy items across all three libraries.
_Avoid_: Syllabus, pacing calendar, scope and sequence

**Level Hub**:
The intermediate screen at `/english` presenting the three `Acquisition Level`s (`L1`, `L2`, `L3`) as a card grid, serving as the entry point into each level's dedicated units page.
_Avoid_: Level selector, level picker, unit directory

**Spiral Review**:
Reusing Master Curriculum Taxonomy items introduced in an earlier English Unit or lower Acquisition Level (`item.level <= unit.level`) inside a later unit to reinforce comprehension and oral production across contexts.
_Avoid_: Backfill, regression review, level mixing

**Audio Model**:
The American English MP3 recording of a Teaching Card's Main Dialogue, linked from its Teacher Sheet (`audio_ref`) so teachers can model natural linking, stress, and intonation before class.
_Avoid_: Voiceover, sound file, audio track
