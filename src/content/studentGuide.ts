// Text of the studentGuide page (/help/...). Edit the HTML here to update the guide.
export const studentGuide = `
<header class="part"><span class="label">OVERVIEW</span><h1>The app at a glance</h1><p>What it does and how a session runs for you</p></header>
<p>Collaborative Writing lets a small group write <b>one shared text</b> together, at the same time, each on their own device. Afterwards another group reads your text, corrects it directly and comments on it, and you do the same for them. Your lecturer can read every group live, correct and comment too, and may show a group on the projector.</p>
<p>You do not need an account: you join with a <b>class code</b>, a <b>nickname</b> and a <b>PIN</b> that you choose.</p>
<h2>How a session runs</h2>
<div class="tablewrap"><table>
<tr><th>Step</th><th>What happens</th></tr>
<tr><td>1</td><td>You open the join page (or scan its QR code with your phone) and enter the class code, your nickname and your PIN.</td></tr>
<tr><td>2</td><td>You wait on a screen that fills up with the names of everyone who has joined. Your lecturer forms the groups.</td></tr>
<tr><td>3</td><td>The writing page opens by itself. Your group writes its shared text; everyone writes in their own colour.</td></tr>
<tr><td>4</td><td>When your lecturer links your group to another one, you correct that group’s text and comment on it. They do the same for you, and their feedback appears under your own text.</td></tr>
<tr><td>5</td><td>Optional: your lecturer shows one group on the projector (the <b>Hot Seat</b>) and the whole class comments.</td></tr>
<tr><td>6</td><td>At the end you download your group’s <b>final version</b> as a Word file to hand in, or print or save a PDF that shows the corrections and feedback too.</td></tr>
</table></div>
<h2>Colours</h2>
<p>Every student has their own colour, and everything you type appears in it. When someone corrects a text, the correction shows in the <b>corrector’s</b> colour, so the writers can see who changed what. Your <b><span style="color:#D00000">lecturer is always red</span></b>; no student gets red. Hover over any text to see the nickname of the person who wrote it.</p>
<header class="part"><span class="label">FOR STUDENTS</span><h1>Student guide</h1><p>Joining, writing together, giving feedback</p></header>
<h2>Before you join</h2>
<div class="box warn"><p><b>Please use a nickname, not your real name.</b> This tool runs on the internet (hosted by Vercel and Google Firebase). Do not write personal details such as your address, phone number or email in your text. Your teacher will tell you how your nickname is matched to you for grading.</p>
</div>
<div class="box"><p><b>Student quick card</b></p>
<p>Address: <b>collab-writing-app-battyaggie.vercel.app/join</b> (or scan the QR code with your phone) · Code from your teacher · Nickname + your own PIN (remember it) · Keep the page open · Type in your own colour · Correct the other group’s text directly · Undo with Ctrl/Cmd + Z · Select words → <b>Comment on this</b> · <b>Final version (Word)</b> to hand in · <b>Print / Save as PDF</b> if you want the corrections too.</p>
</div>
<h2>1. Join the class</h2>
<ol>
<li>Open <b>collab-writing-app-battyaggie.vercel.app/join</b> in your browser. <b>On a phone?</b> If your teacher shows the join page on the projector, point your phone’s camera at the <b>QR code</b> (“Join from your phone”) and the page opens, with no typing.</li>
<li>Type the <b>class code</b> your teacher gives you, for example <code>BMR</code>. The same code works every week: it takes you to the exercise your teacher has opened.</li>
<li>Type a <b>nickname</b>. If your teacher has made a <b>class list</b>, you see a list of first names instead: choose <b>your name</b> (not on the list? press <b>My name isn’t on the list</b> and type a nickname). If your teacher has planned the groups, you go straight into your group.</li>
<li>Choose a <b>PIN</b> (4 to 32 characters) and press <b>Join Session</b>. The first time, this <b>sets</b> your PIN for the class; use the same one every time. Remember it: it is what brings your text back.</li>
<li>Your browser remembers the code and your nickname, so next time they are already filled in.</li>
<li><b>Several exercises open?</b> Then you are asked which one to work on. A tag shows <i>continue</i> (you have already worked in it on this device) or <i>latest</i> (the newest one). Pick one.</li>
</ol>
<p><b>Carrying on at home or on another device.</b> Open the join page, enter the same class code, the <b>same nickname and the same PIN</b>, and you land in your own group with your own text. (With a class list: the same name and PIN.) <b>In the Process Lab</b> you only sign in once: when the writing area opens again later in the exercise on the same device, it takes you straight back to your group without asking for the PIN. After five wrong PINs in a row, the nickname is locked for 10 minutes. <b>Forgotten your PIN?</b> Ask your teacher to reset it; you then have 30 minutes to choose a new one.</p>
<h2>2. The waiting screen</h2>
<p>After joining you see “You’re in” and a short checklist: <i>You have joined the class</i> → <i>Your teacher is forming the groups</i> → <i>Your teacher starts the writing task</i>. When the teacher has put you in a group, your group and your group mates appear. <b>Keep this page open.</b> The writing page appears by itself; you do not need to refresh. At the top of the writing page you see your <b>group name</b> (for example “Group 3”) and the names of your group mates in their colours; <b>your own name is bold and underlined</b>.</p>
<p><b>Choose your colour.</b> You are given a colour automatically. On the waiting screen and at the top of the writing page you can pick a different one. Colours already taken by someone else are marked with their name. If someone picks the colour a moment before you, you will be asked to choose another.</p>
<p><b>Joined late?</b> If the exercise has already started, you wait until the teacher puts you in a group. Then the writing page opens by itself.</p>
<h2>3. Write together</h2>
<p>The tab <b>Our Writing</b> holds your group’s shared text. Click into the text and type. Everyone in the group sees each other’s words appear live.</p>
<ul>
<li><b>Your words are in your colour.</b> Hover over a word to see who wrote it.</li>
<li><b>Saving is automatic.</b> A small line under the text shows “Saved” with the time. If you see <span style="color:#C1440E">“Not saved – check your connection”</span>, check your Wi-Fi before you carry on. A word count is shown there as well.</li>
<li><b>Everyone writes in the same text box</b>, like a shared document. Agree who writes where, and avoid typing in the same place at the same moment.</li>
<li><b>Changing someone else’s words?</b> Only the words <i>you</i> type take your colour. The rest of the sentence keeps the colour of whoever wrote it.</li>
<li><b>Undo and redo.</b> The buttons <b>Undo last change</b> and <b>Redo</b> above the text (or Ctrl/Cmd + Z and Ctrl/Cmd + Shift + Z) take back or put back your last change, such as a sentence you deleted by mistake. A few quick keystrokes count as one change. Other people’s changes are never undone. If someone else has changed those words since, you see a message that it can’t be undone.</li>
<li><b>Feedback on your text appears under it.</b> Below the writing box, the box <b>Feedback on our writing</b> lists the comments from your teacher and from the group reviewing you. Your teacher’s corrections and comments are shown in red, corrections by other students in their colours. Comments about particular words are highlighted in your text. The <b>newest comment is at the top</b>.</li>
<li><b>Tick a comment when you have dealt with it.</b> Each comment has a box <b>Done / changed</b>. Tick it once you have changed your text or decided what to do; the comment turns pale and its highlight disappears from your text. The box shows how many comments are done. Anyone in your group can tick or untick, and your teacher can see it.</li>
<li><b>Words your teacher deletes</b> stay in the text, struck through <b><span style="color:#D00000">in red</span></b>. Words deleted by other students stay struck through in the colour of whoever wrote them.</li>
</ul>
<h2>4. Give feedback to another group</h2>
<p>When your teacher links your group to another one, a blue banner appears on your writing page and the tab <b>Give Feedback</b> becomes available (before that it is greyed out). In that tab you see the <b>other group’s text, live</b>.</p>
<ol>
<li><b>Correct directly.</b> Click into their text and fix mistakes. Your correction shows in <i>your</i> colour. If you delete words, they stay in the text <s>struck through</s>, so the writers can see what was there. Your teacher keeps a copy of the original text.</li>
<li><b>Comment on a part.</b> Select some words and press <b>Comment on this</b>. Write your comment and post it. The words are then highlighted in their text.</li>
<li><b>Comment on the whole text.</b> Use the box at the bottom (“What’s working well? What could be clearer?”). Post each piece of feedback separately: one comment per click.</li>
<li><b>Changed your mind?</b> Under each of <i>your own</i> comments there are <b>Edit</b> and <b>Delete</b> links. Use them to reword a comment or take it back (Delete asks you to confirm). You cannot change other people’s comments, and nothing can be changed once the exercise is closed.</li>
</ol>
<p>The feedback <b>your own group</b> receives is not in this tab: you find it under your text in the <b>Our Writing</b> tab, in the box <b>Feedback on our writing</b>, and the corrections other groups make to your text show in the text itself, in their colours. Hot Seat feedback stays on the Hot Seat tab.</p>
<h2>5. Hot Seat</h2>
<p>The Hot Seat is optional and is <b>off until your teacher starts it</b>. When your teacher shows a group on the projector, a yellow banner and a <b>Hot Seat</b> tab appear. If you see no Hot Seat tab, your class is not using it. Read the text on the projector and add what is working well and what could be clearer. This is <b>separate</b> from the group you review: feedback in the Give Feedback tab goes to your assigned group, feedback in the Hot Seat tab goes to the group on the projector. If your own group is in the hot seat, you see what the class is saying about your writing.</p>
<h2>6. Hand in your text: final version, or print</h2>
<p><b>Final version for handing in.</b> At the top right of the tabs, next to Print, there are two buttons:</p>
<ul>
<li><b>Final version (Word)</b> downloads your group’s text as a Word file (.docx) named after your class, exercise and group. All corrections are <b>accepted</b>: struck-through words are gone, the text is in one colour, and there are no names and no comments in it. Open it in Word, check it, and upload it where your lecturer asks (for example Moodle).</li>
<li><b>Copy final text</b> copies the same clean text, so you can paste it into another document.</li>
</ul>
<p>Both buttons are greyed out until your group has written something. The final version always shows the text as it is <i>now</i>, so download it after the last correction has been made.</p>
<p><b>Print / Save as PDF.</b> Press <b>Print / Save as PDF</b>. A new page opens with one sheet for your group, showing: a table of who is which colour, the original text, the text with all corrections, and the feedback your group received. In your browser’s print dialog choose <b>Save as PDF</b> (on a Mac: PDF button, bottom left) and keep “Background graphics” on if you can, so colours show. Corrections are printed as coloured text, with no names inside the text. The two final-version buttons are on this page too.</p>
<h2>7. Next exercise, closed exercise</h2>
<ul>
<li>Other exercises of your class that are still open appear in a blue bar at the top, one button each. Click one to switch; if you already worked in it on this device you go straight back, otherwise you join it. A newly opened exercise shows up by itself.</li>
<li>When an exercise is <b>closed</b>, you can still read, print and save everything, but nothing can be changed any more.</li>
</ul>
<h2>Something not working?</h2>
<div class="tablewrap"><table>
<tr><th>Problem</th><th>What to do</th></tr>
<tr><td>“That class code wasn’t found”</td><td>Check the code with your teacher. Capitals do not matter; spaces and typing slips do.</td></tr>
<tr><td>“Your teacher hasn’t opened an exercise yet”</td><td>You entered the class code, but no exercise is open. Wait a moment and try again. If it says the exercises are closed, ask your teacher.</td></tr>
<tr><td>PIN messages</td><td><b>“That PIN doesn’t match”</b>: check your PIN, or choose another nickname if a classmate already uses yours. <b>“Too many wrong PINs”</b>: wait the minutes shown (up to 10). <b>“Time to choose a new one has run out”</b>: ask your teacher to reset the PIN again.</td></tr>
<tr><td>The QR code does not open anything</td><td>Use the camera app of your phone (not a photo) and hold it steady. Or type the web address shown on the join page.</td></tr>
</table></div>
<header class="part"><span class="label">GOOD TO KNOW</span><h1>Good to know</h1><p>Privacy and a few limits</p></header>
<h2>Privacy</h2>
<ul>
<li>The app runs on the internet (Vercel for the web pages, Google Firebase for data). <b>Use a nickname and never enter personal details</b> such as your address, phone number or email.</li>
<li>Anyone who knows the class code can join the class, so share it only in your group.</li>
<li>Your texts and feedback are stored until your lecturer deletes the exercise or class.</li>
<li>Your PIN is stored only as a scrambled (hashed) value, never as text, and nobody can read it, not even your lecturer. Five wrong guesses lock a nickname for 10 minutes. <b>Do not use a PIN you use anywhere else.</b></li>
<li>If PIN checking is not set up on the server, the PIN is simply ignored: joining works, but you cannot get your text back on another device.</li>
</ul>
<h2>Known limits</h2>
<ul>
<li>The group-to-group feedback is still being refined with real classes. If something looks odd, tell your lecturer what you did, what you expected and what happened.</li>
<li>If a sentence seems to vanish after several people edited the same paragraph (for example after pressing Enter or Backspace), tell your lecturer at once and note which words were around it.</li>
<li>If two students join in the same second they might briefly get the same colour; the app corrects this automatically.</li>
<li>If your text suddenly shows “Not saved”, check your Wi-Fi first. If the whole class has the problem, tell your lecturer.</li>
</ul>
<h2>Help</h2>
<p>Ask your lecturer first. Say the class code, what you were doing and, if you can, show a screenshot.</p>
`;
