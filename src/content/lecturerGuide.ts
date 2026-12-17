// Text of the lecturerGuide page (/help/...). Edit the HTML here to update the guide.
export const lecturerGuide = `
<header class="part"><span class="label">OVERVIEW</span><h1>The app at a glance</h1><p>What it does and how a session runs</p></header>
<p>Collaborative Writing lets small groups of students write <b>one shared text</b> at the same time, on their own devices. Afterwards another group reads the text, corrects it directly and comments on it. The teacher can read every group live, correct and comment as well, show any group on the projector, and print everything at the end.</p>
<p>Students do not need an account (there is a separate <a href="/help/students">student guide</a> you can share with your students): they join with a <b>class code</b>, a <b>nickname</b> and a <b>PIN</b> of their own choice (which lets them carry on from another device). Teachers sign in with an email address and a password.</p>
<h2>How a session runs</h2>
<div class="tablewrap"><table>
<tr><th>Step</th><th>Who</th><th>What happens</th></tr>
<tr><td>1</td><td>Teacher</td><td>Creates the class once (e.g. <b>BMR</b>) and opens a new writing exercise in it. The waiting room shows the address and the class code.</td></tr>
<tr><td>2</td><td>Students</td><td>Open the address (or scan the QR code on the join page with their phone), type the class code, a nickname and a PIN, and wait on a screen that fills up with the names of everyone who has joined.</td></tr>
<tr><td>3</td><td>Teacher</td><td>Forms the groups (at random, or by hand) and presses <b>Start Session</b>.</td></tr>
<tr><td>4</td><td>Students</td><td>The writing page opens by itself. Each group writes its shared text; every student writes in their own colour.</td></tr>
<tr><td>5</td><td>Teacher</td><td>Reads groups live and gives feedback. Links finished groups so they review each other, or presses “Time’s up”: each remaining group then gives feedback to the next group by number.</td></tr>
<tr><td>6</td><td>Students</td><td>The reviewing group corrects the other text directly and adds comments. The original writers see the changes at once.</td></tr>
<tr><td>7</td><td>Both</td><td>Optional <b>Hot Seat</b>: the teacher shows one group on the projector and the whole class comments.</td></tr>
<tr><td>8</td><td>Both</td><td>Everyone can print or save a PDF. Students can also download a clean <b>final version</b> as a Word file. The teacher can export all feedback as CSV for grading and close the exercise.</td></tr>
</table></div>
<h2>Colours</h2>
<p>Every student gets their own colour, and everything they type appears in that colour. When someone corrects a text, the correction shows in the <b>corrector’s</b> colour, so the writers can see who changed what. The <b><span style="color:#D00000">teacher is always red</span></b>; no student ever gets red. Hover the mouse over any text to see the nickname of the person who wrote it.</p>
<header class="part"><span class="label">FOR LECTURERS</span><h1>Lecturer guide</h1><p>Setting up, running a session, reviewing and printing</p></header>
<h2>1. Your teacher account</h2>
<p>Teacher accounts are <b>approved by an administrator</b>; there is no self-service sign-up. Send your <b>work email address</b> to your administrator (for a lecturer at another university this is usually Mark Adams, who runs the app, or an administrator at your own university). Once the address is approved:</p>
<ol>
<li>Your administrator sends you a ready-made email with a <b>one-time link</b> (the link works once and only for a limited time, so use it soon). Alternatively open <b>collab-writing-app-battyaggie.vercel.app/teacher/login</b>, enter your email address and press <b>Send me a password link</b>; Firebase then emails you a link.</li>
<li>Open the link and <b>choose your password</b>.</li>
<li>Open <b>collab-writing-app-battyaggie.vercel.app/teacher/login</b>, enter your email address and password and press <b>Sign In</b>. You land on <b>My Classes</b>.</li>
</ol>
<p><b>The email does not arrive?</b> Some universities block the automatic sender used by the “Send me a password link” button. Look in your spam folder; if nothing is there, ask your administrator to use <b>Send email with link</b> instead, which sends the link from the administrator’s own mailbox. An address that has not been approved cannot create classes.</p>
<p>Use <b>Sign out</b> (top right) when you are done, especially on a shared computer. If you teach on a lecture-room computer, remember that a teacher sign-in and a student session in the same browser replace each other.</p>
<h3>For administrators: approving other teachers</h3>
<p>Administrators see a <b>Teacher accounts</b> link on My Classes (it leads to <b>collab-writing-app-battyaggie.vercel.app/teacher/admin</b>). There they:</p>
<ul>
<li><b>Approve</b> teachers: type email addresses (one per line); approving creates the account. <b>Remove</b> an address to withdraw access (the account is switched off).</li>
<li>Press <b>Send email with link</b> next to an address: your mail program opens a ready-made email with a one-time password link. You choose which of your addresses sends it. Send it right away.</li>
<li>See when each teacher last signed in.</li>
<li><b>Main administrators</b> (set up by Mark) see and manage everybody. They can press <b>Make administrator</b> next to an approved teacher; that teacher then becomes a <b>university administrator</b>, who sees, approves, removes and sends links <b>only for addresses with the same email ending</b> (for example only @your-university.ac.at). A university administrator cannot see other universities’ teachers, cannot remove another administrator and cannot make administrators. Free mail addresses (gmail.com, gmx.at, outlook.com and similar) cannot be made administrators.</li>
<li><b>Approve all existing accounts</b> is a one-off button for main administrators, for accounts created before approval was introduced.</li>
</ul>
<h2>2. Create a class (once per group of students)</h2>
<ol>
<li>On My Classes press <b>+ New Class</b>.</li>
<li>Choose the <b>semester</b>, type a short <b>class name</b> (for example <code>BMR</code>) and the usual <b>group size</b> (1 to 8; choose 1 when each student writes alone, for example the Note-taker in the Process Lab VR). The class name becomes the <b>class code</b>.</li>
<li>Press <b>Create Class</b>. You arrive on the class page, which shows the address students use and the class code in large letters.</li>
<li>The class code stays the same every week. Students always enter the same code; it takes them to your open exercise(s).</li>
</ol>
<h3>Class list (optional)</h3>
<p>On the class page, the panel <b>Class list</b> lets you plan groups before class. Press <b>Add a class list</b>, type or paste <b>first names only</b>, one per line, and press <b>Save class list</b>. You can paste a column from Excel or Moodle: if you paste several columns, only the first one is kept, and a header such as “First name” is skipped. When two students share a first name, add an initial (“Anna M.”, “Anna K.”); the app will not save a list with the same name twice. Anyone with the class code can see the list. Only the owner of the class can change it; co-teachers can plan groups with it.</p>
<p>With a class list, students no longer type a nickname: after entering the class code they <b>choose their name</b> from the list and set their PIN, and from then on nobody else can use that name. A student whose name is missing can press <b>My name isn’t on the list</b> and type a nickname as before. If you change a name on the list later, that student has to set a new PIN with the new name.</p>
<h3>Co-teachers and substitutes</h3>
<p>If another lecturer is going to take your class (for example while you are ill), add them as a <b>co-teacher</b> on the class page, under <b>Co-teachers</b>: type their email address and press <b>Add co-teacher</b>. They need a teacher account on the app first (an administrator approves it on <b>Teacher accounts</b>).</p>
<ul>
<li>The class then appears in their <b>My Classes</b> list, marked “Co-teacher”. They can open new exercises, run the waiting room, groups, dashboard, projector and Hot Seat, give feedback (in red, as “Teacher”), reset PINs, close and reopen exercises.</li>
<li>Everything stays in <b>your</b> class: you see all exercises, texts and feedback for grading, including exercises they opened.</li>
<li>Only you can delete exercises or the class, and add or remove co-teachers. Press <b>Remove</b> next to their address when you are back.</li>
<li>Co-teachers work for whole classes, not for single sessions, and only on the online (Vercel) version of the app for now.</li>
</ul>
<p class="small"><b>Single sessions.</b> The older single-session screen (a class with exactly one task) still works, and such sessions are listed under “Single sessions (no class)”.</p>
<h2>3. Open a writing exercise</h2>
<ol>
<li>On the class page, under <b>New writing exercise</b>, type an exercise name (for example “Week 3 – Writing an email”) and the group size.</li>
<li>Read the notice students will see (the privacy note about nicknames). It appears on the join screen and in the waiting room.</li>
<li>Press <b>Create Exercise &amp; Open Waiting Room</b>. Students who enter the class code can now join it.</li>
<li><b>Every exercise that is not closed is open to students.</b> If several are open, students choose which one to work on after entering the class code, and can switch between them, even at home. The newest one is tagged <b>latest</b> (use <b>Mark as latest</b> to tag a different one). Close an exercise when it should no longer appear.</li>
</ol>
<h2>4. Waiting room and groups</h2>
<p>The <b>waiting room</b> shows the address, the class code and the names of students as they join, with a counter. You do not have to wait for everyone. <b>Tip:</b> the join page shows a <b>QR code</b> for its own address; open the join page on the projector and students on phones can scan it instead of typing.</p>
<ol>
<li>Press <b>Form Groups Randomly</b>, or <b>I’ll assign them myself</b>. The two buttons switch on when the first student has joined, and show “Opening…” until the next page appears.</li>
<li><b>Planning the groups in advance.</b> If the class has a class list, press <b>Plan groups from class list</b> (you can do this before anyone has joined, for example the day before). Choose the number of groups, then press <b>Fill groups randomly</b>, copy the groups of an earlier exercise with <b>Same groups as in … → Copy</b>, or choose a group for each name. Press <b>Save groups</b>. Students who pick their name when joining go <b>straight into their group</b> and see their group mates on the waiting screen; students left out of the plan, or who typed a nickname, wait in <i>Unassigned</i> until you place them. On <b>Review Groups</b> each group shows who is <b>not here yet</b>; <b>Change the plan</b> takes you back to the plan.</li>
<li>On <b>Review Groups</b> you see every group with its members. Use the drop-down next to a student to move them to another group or to <i>Unassigned</i>. The number of groups is the number of students divided by the group size. If the groups could not be set up, a message with a retry button appears.</li>
<li>Press <b>Start Session</b> (with planned groups you can press it even before anyone has joined: students then go straight to the writing page). All students’ waiting screens turn into the writing page at once. No group is projected yet and students see no Hot Seat tab: the Hot Seat starts only when you start it (see 7).</li>
</ol>
<h2>5. The dashboard: running the session</h2>
<p>The dashboard is your control centre. A green line reminds you that <b>writing and feedback are saved automatically</b>. Top right: <b>Feedback</b> (review and export) and <b>Print / Save as PDF</b>.</p>
<h3>Group cards</h3>
<p>Each card lists the members in their colours, who the group <b>gives feedback to</b> and who it <b>gets feedback from</b>, and these actions:</p>
<ul>
<li><b>Give feedback</b> – open that group’s live text yourself (see 6).</li>
<li><b>Project to Class</b> – switch the Hot Seat to this group (appears once the Hot Seat is started, see 7). The card shows a green LIVE badge. <b>Open Projector →</b> opens the full-screen view in a new window.</li>
<li><b>Move…</b> next to a member – move a student to another group, a new group, or out of the group, even while writing is under way. The other groups are not disturbed.</li>
<li><b>Remove</b> next to a student – takes a student out of the exercise, for example a duplicate nickname (you are asked to confirm). Their writing stays in the text; if they join again with nickname and PIN, they appear as a new student without a group.</li>
<li><b>Delete group</b> – appears on a group with <b>no students</b> and deletes that empty group (with any text in it). A group without students takes no part in the feedback round.</li>
</ul>
<h3>Late joiners and reconnections</h3>
<p>Students who join after the start, or come back on a new device, appear in an orange box <b>Not in a group yet</b>. They wait on their screen. Choose a group from the drop-down next to their name (or <b>+ New group</b>), or press <b>Add all to the smallest groups</b>. Their writing page opens by itself.</p>
<h3>Forgotten PINs</h3>
<p>The panel <b>Reset a forgotten PIN</b> sits on the dashboard. Choose the student’s nickname and press <b>Reset PIN</b>. The student keeps their group and text and has <b>30 minutes</b> to join again with the class code, the same nickname and a new PIN. During those 30 minutes anyone typing that nickname can choose the PIN, so reset it when the student is ready. PINs belong to the class and work for all its exercises.</p>
<h3>Groups give each other feedback</h3>
<ol>
<li>When two groups have finished, choose them in the two drop-downs, tick or untick <b>They review each other</b>, and press <b>Link groups</b>. (Unticked: the first group reviews the second one only.) If a group already has a link, the app asks before replacing it; links are never replaced without your answer.</li>
<li>When time is up, press <b>Time’s up – each group gives feedback to the next</b>. This is a <b>round robin by group number</b>: each group that is not yet linked gives feedback to the next group above it (group 1 to group 2, group 2 to group 3 … and the last group back to group 1), so <b>every group gives and gets feedback</b>. Links you made by hand stay, and the groups they already cover are skipped. Groups without students are left out. A message tells you what was done; if some group could not be covered, it names it, and you can link it by hand.</li>
<li>A <b>red warning</b> under the link controls names any group that gets no feedback or gives feedback to nobody, so you can fix it before the round starts.</li>
<li>To undo a link, press <b>unlink</b> on the group’s card (the group’s own “gives feedback to” line), or the <b>×</b> next to a group in its “gets feedback from” line, to stop one particular group reviewing it. <b>Remove all links…</b> clears every link and lets you start again; texts and feedback stay.</li>
<li>The moment a group is linked, a copy of the reviewed group’s text is saved as its <b>original</b> (only the first time). The printouts show original and corrected text side by side.</li>
</ol>
<h2>6. Give feedback to a group yourself</h2>
<p>From a group card press <b>Give feedback</b>. You see the group’s text live while the students keep writing. Buttons at the top let you jump between groups.</p>
<ul>
<li><b>Correct directly.</b> Your corrections show in <b><span style="color:#D00000">red</span></b>, and the students see them at once. Words you delete stay in the text, struck through and also in red (other students’ deletions stay in the writer’s colour).</li>
<li><b>Comment on a part.</b> Select words and press <b>Comment on this</b>; the words are highlighted for the students.</li>
<li><b>Comment on the whole text</b> in the box below. All comments on the group, from you and from other groups, are listed there. You can <b>Edit</b> or <b>Delete</b> your own comments (not other people’s).</li>
<li>Students see your comments and corrections under their text on the Our Writing tab, in the box “Feedback on our writing”, together with the comments from the group reviewing them. Yours are shown in red, and the newest comment is at the top. The students tick a comment as <b>Done / changed</b> when they have dealt with it, so you can see how far each group has got.</li>
</ul>
<h2>7. Projector and Hot Seat</h2>
<p>Open the projector on the classroom computer (<b>Open Projector →</b> on the dashboard). It shows the group you have chosen with <b>Project to Class</b>, large and read-only, with a green LIVE badge. There is a second projector page for the <b>feedback</b> given to that group. While no group is projected, it shows “Waiting for the teacher to project a group…”. <b>The Hot Seat is off until you start it.</b> In the dashboard panel <b>Hot seat (whole-class feedback)</b> choose a group and press <b>Start hot seat feedback</b>; only then do students see a yellow banner and the <b>Hot Seat</b> tab and can comment on the projected group (their Give Feedback tab stays separate). Switch groups with <b>Project to Class</b> on the cards. <b>Stop hot seat feedback</b> removes the tab from all students again. Most classes only need the group-to-group feedback.</p>
<h2>8. Reviewing feedback and grading</h2>
<p>Press <b>Feedback</b> on the dashboard. There are two views, with an <b>Export as CSV</b> button in each:</p>
<ul>
<li><b>By group</b> – all feedback each group received.</li>
<li><b>By student</b> – all feedback each student has written, for grading individual contributions. Students appear under their nicknames, so keep a note of which nickname belongs to whom.</li>
</ul>
<p>Group-to-group feedback and Hot Seat feedback are stored in the same place, so both appear in the views and in the CSV export.</p>
<h2>9. Printing, final version and PDF</h2>
<p><b>Print / Save as PDF</b> on the dashboard opens a printout with <b>one page per group</b>. Each page has a table of who is which colour and their role (writer in this group / reviewer from another group), the original text, the corrected text in colours with deleted words struck through, and the feedback the group received. Students can print the same sheet for their own group. Choose <b>Save as PDF</b> in the print dialog. Names never appear inside the text, only in the colour table.</p>
<p><b>Final version for hand-in.</b> Students have two buttons, <b>Final version (Word)</b> and <b>Copy final text</b>. They give a clean text with all corrections accepted (struck-through words removed), in one colour, with no names and no comments, ready to upload to Moodle or another platform. You do not have to do anything for this; tell students to download it after the last correction.</p>
<h2>10. Closing, reopening and deleting</h2>
<ul>
<li><b>Close this exercise</b> (dashboard, or <b>Close</b> in the exercise list): students can still read, print and download, but nothing can be changed, including comments. Use it after the class or the deadline. <b>Reopen</b> undoes it.</li>
<li><b>Delete</b> (My Classes, class page; only the teacher who created the class): permanently deletes an exercise or a whole class with all texts, comments, feedback, nicknames and PINs. You must type the class code to confirm. <b>It cannot be undone.</b> Export the CSV and save the PDFs first.</li>
</ul>
<h2>Suggested lesson flow (45–90 minutes)</h2>
<div class="tablewrap"><table>
<tr><th>When</th><th>What you do</th></tr>
<tr><td>Before class</td><td>Create the exercise. Put the address and class code on the first slide, or open the join page on the projector so students can scan the QR code.</td></tr>
<tr><td>First 5 min</td><td>Students join. Remind them: nickname only, and a PIN they will remember. Watch the counter in the waiting room.</td></tr>
<tr><td>Start</td><td>Form groups randomly, check them, Start Session. Move late arrivals from the orange box. Remove duplicates and delete empty groups.</td></tr>
<tr><td>Writing</td><td>Open Give feedback for a few groups; correct in red, comment on words. Link groups as they finish.</td></tr>
<tr><td>Time’s up</td><td>Press <b>Time’s up – each group gives feedback to the next</b>. Groups review each other.</td></tr>
<tr><td>End</td><td>Optional Hot Seat on the projector. Ask students to download the <b>Final version (Word)</b> and upload it to Moodle. Export CSV. Close the exercise.</td></tr>
</table></div>
<h2>Teacher troubleshooting</h2>
<div class="tablewrap"><table>
<tr><th>Problem</th><th>What to do</th></tr>
<tr><td>Student cannot join</td><td>Check the code and that at least one exercise of the class is not closed. A closed exercise cannot be joined.</td></tr>
<tr><td>Student forgot the PIN</td><td>Use <b>Reset PIN</b> on the dashboard (see 5). If a student cannot carry on from another device, check that the nickname is spelled exactly as before.</td></tr>
<tr><td>Student not in any group</td><td>Look for the orange <b>Not in a group yet</b> box on the dashboard.</td></tr>
<tr><td>Password link email does not arrive</td><td>Check spam. Ask your administrator to press <b>Send email with link</b>, which sends it from their own mailbox. The link works once and for a short time only; ask for a new one if it has expired.</td></tr>
<tr><td>Cannot sign in or create classes</td><td>Your address has probably not been approved, or has been removed. Ask your administrator. Check that you use exactly the approved address.</td></tr>
<tr><td>A class does not show up</td><td>Reload My Classes. Classes appear only under the account that created them.</td></tr>
<tr><td>Testing alone on one computer</td><td>All private/incognito windows of one browser count as one student. Use a normal window plus a private window, or different browsers (Chrome, Safari, Firefox). A teacher sign-in and a student in the same browser replace each other.</td></tr>
<tr><td>Colours look pale in print</td><td>Browsers often drop background fills; the app prints coloured text instead. Switch on “Background graphics” in the print dialog if you can.</td></tr>
</table></div>
<header class="part"><span class="label">GOOD TO KNOW</span><h1>Good to know</h1><p>Privacy, limits and what is coming</p></header>
<h2>Privacy</h2>
<ul>
<li>The current version runs on the internet (Vercel for the web pages, Google Firebase for sign-in and data). <b>Students use nicknames and must not enter personal details.</b> Teachers sign in with their work email address, which is stored for sign-in.</li>
<li>Anyone who knows a class code can join that class, so share it only with your students and in the room.</li>
<li>Texts and feedback are stored until the teacher deletes the exercise or class.</li>
<li>The PIN is stored only as a scrambled (hashed) value, never as text, and nobody can read it, including teachers. Five wrong guesses lock a nickname for 10 minutes. Deleting a class deletes its nicknames and PINs. <b>Do not use a PIN you use anywhere else.</b></li>
<li>On a server where PIN checking is not set up, the PIN is simply ignored: joining works, but you cannot get your text back on another device.</li>
<li><b>Lecturers at other universities:</b> please check with your own data protection office whether you may use an internet service of this kind with your students. Because only nicknames are used, no student names are stored, but the rules at your institution decide.</li>
<li>A separate version for hosting on Technikum’s own servers (no outside internet access, reachable on Eduroam or via VPN, with its own request-and-approve sign-in for lecturers) is prepared for Technikum use only. Lecturers at other universities use the internet version described in this manual.</li>
</ul>
<h2>Known limits (December 2026)</h2>
<ul>
<li>The whole group-to-group flow has been tested by Mark with a teacher and two students and used with real classes; it is still being refined. Please report anything odd (what you did, what you expected, what happened).</li>
<li>Mixed-colour paragraphs: pressing Enter or Backspace inside a paragraph that several people wrote is still being checked. (When a student changes a few words, only those words take the student’s colour; the rest keeps its writer’s colour. Undo is available to students and takes back only their own last changes.) If a sentence seems to vanish, tell your teacher at once and note which words were around it.</li>
<li>If two students join in the same second they could briefly get the same colour; the app corrects this automatically.</li>
<li>The app runs on free plans, which limit how many classes can use it on one day (about four classes of normal size per day is a safe figure for all lecturers together). If texts stop saving, tell the administrator.</li>
<li>Not built yet: a timer, star ratings on feedback, Excel export (CSV only), a “last typed” indicator per group, and hiding received feedback until the teacher releases it.</li>
</ul>
<h2>Help and feedback</h2>
<p>Questions or problems: contact Mark Adams, English, FH Technikum Wien. Include the class code, what you were doing and, if possible, a screenshot.</p>
`;
