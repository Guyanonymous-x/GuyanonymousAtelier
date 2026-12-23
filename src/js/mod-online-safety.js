    // V10: Online safety cards. Made by tools/models/convert.js from its working model: change the model or tools/models/models.js, then convert again.
    MODEL10.make(980, 'online-safety', 'Online safety cards', 'Teaching',
      'Short situations to sort and talk about: go ahead, ask first, or stop and tell. 24 cards for each age group.',
      [pSel('group', 'Students', 'young', [['young', 'Grades 3 to 5'], ['older', 'Grades 6 to 9']]),
        pSel('many', 'Number of cards', '24', ['12', '24']),
        pBool('mat', 'Sorting mat', true),
        pBool('cards', 'Cards to cut out', true),
        pBool('sheet', 'Think and write page', true),
        pBool('notes', 'Teacher notes and answers', true),
        pBool('serious', 'Grades 6 to 9: use the three most serious cards (private photos, a friend at risk)', false),
        Object.assign(pText('own', 'Your own cards, one on each line', ''), { multi: true }),
        Object.assign(pNum('seed', 'Version (another number gives a new one)', 1, 1, 9999, 1), { seed: true })],
      {  },
      /* i18n-words: [] */
      // i18n-model-code
      '<div><div><label><select id="group"><option value="young"></option><option value="older"></option></select></label><label><select id="many"><option value="12"></option><option value="24" selected></option></select></label></div><div><fieldset><label class="tick"><input type="checkbox" id="mat" checked></label><label class="tick"><input type="checkbox" id="cards" checked></label><label class="tick"><input type="checkbox" id="sheet" checked></label><label class="tick"><input type="checkbox" id="notes" checked></label><label class="tick"><input type="checkbox" id="serious"></label></fieldset></div><div><label><textarea id="own" rows="4"></textarea></label></div></div><div></div></div>',
      function (K) {
'use strict'; const { PW, PH, LEFT, RIGHT, WIDE, MID, INK, GREY, PALE, find, num, pen, FACE, safe, wideOf, say, draw1, line, box, round, place, fitSize, lines, flow, Page, table, clock, chance, document, window, print, setTimeout, clearTimeout, addEventListener, held10, inLang, TX, locale10, short10, dots10 } = K;
// Shared drawing kit. All sizes are millimetres on a letter page.

// Text with **bold** words and {20} for a blank line 20 mm wide. A word such as ~10~ keeps its spaces.

// A table: widths are shares, rows are lists of words.

// A clock face with hands.

const PILES={go:[TX('Go ahead'),TX('This is fine. It is kind, and it keeps private things private.')],ask:[TX('Ask first'),TX('Check with an adult you trust, or with the person in the picture, before you do it.')],stop:[TX('Stop and tell'),TX('Do not answer or click. Tell an adult you trust. You are not in trouble.')]};
const CARDS={young:[
[TX('You tell your cousin in a family chat that you liked the soccer game.'),'go',TX('You know this person, and nothing private is shared.')],
[TX('You use a made-up player name that does not show your real name or age.'),'go',TX('A made-up name keeps your real name private.')],
[TX('You look up “how do volcanoes erupt” with the search tool your teacher showed you.'),'go',TX('Your teacher chose this tool for school work.')],
[TX('You write “Great drawing!” under a classmate’s picture on the class page.'),'go',TX('Kind words are always a good thing to share.')],
[TX('You log out of the class tablet when you are finished.'),'go',TX('Logging out keeps the next person out of your account.')],
[TX('You help your grandmother find her favourite song on her tablet while she sits beside you.'),'go',TX('She is with you and said yes.')],
[TX('You make a password from three odd words and tell only your parent or guardian.'),'go',TX('Long, odd passwords are strong. A parent or guardian may know it.')],
[TX('A mean message is about someone else. You do not send it on. You tell your teacher.'),'go',TX('Not passing it on and telling an adult both help.')],
[TX('A game asks for your birthday before you can play.'),'ask',TX('A birthday is private. An adult can decide if the game needs it.')],
[TX('You want to put a photo of you and your friend on a website.'),'ask',TX('Ask an adult, and ask your friend too. It is your friend’s picture as well.')],
[TX('A free app asks to use the camera and to know where you are.'),'ask',TX('Many apps do not need this. An adult can check and say no.')],
[TX('A game says you can buy 100 gold coins with one tap.'),'ask',TX('One tap can cost real money.')],
[TX('You find a new video site that a friend told you about.'),'ask',TX('An adult can check that the site is right for your age.')],
[TX('A quiz asks for your school’s name and your grade.'),'ask',TX('Together, these can tell a stranger where to find you.')],
[TX('A message says “Update now” and you do not know what it is.'),'ask',TX('It may be real or it may be a trick. An adult can check.')],
[TX('You want to join a group chat, and you do not know everyone in it.'),'ask',TX('An adult can help you find out who is in the chat.')],
[TX('A player you have never met asks where you live.'),'stop',TX('Never tell a stranger where you live.')],
[TX('Someone online says, “Keep this a secret from your parents.”'),'stop',TX('A safe person does not ask you to keep secrets from the adults who look after you.')],
[TX('A picture comes up that makes you feel scared or upset.'),'stop',TX('Turn the screen away and tell an adult. It is not your fault.')],
[TX('Someone you met in a game wants to meet you at the park.'),'stop',TX('People online may not be who they say they are.')],
[TX('A pop-up says, “You won a prize! Type your address.”'),'stop',TX('This is a trick to get your address.')],
[TX('Someone keeps sending you mean messages.'),'stop',TX('Do not answer. Save the messages and show an adult.')],
[TX('A stranger asks you to send a photo of yourself.'),'stop',TX('Never send a photo to someone you do not know.')],
[TX('A friend says, “Tell me your password or I will not be your friend.”'),'stop',TX('A good friend does not ask for your password. An adult can help.')]],
older:[
[TX('You set your account to private and remove followers you do not know.'),'go',TX('You decide who sees what you post.')],
[TX('You turn on a second login step, such as a code sent to your phone.'),'go',TX('A stolen password is not enough to get in.')],
[TX('You name the website and the author when you use a fact in your project.'),'go',TX('Giving credit is honest and lets others check the fact.')],
[TX('Your friend is being teased in a chat. You send your friend a kind message and offer to go with them to an adult.'),'go',TX('Support helps, and so does getting an adult involved.')],
[TX('You check a surprising story on two other news sites before you share it.'),'go',TX('Checking first stops false stories from spreading.')],
[TX('You use a different long password for each account and keep them in a password manager.'),'go',TX('If one password leaks, the others are still safe.')],
[TX('You cover the street name and house number before you post a photo of your new bike.'),'go',TX('Small details in a picture can show where you live.')],
[TX('You leave a group chat that has turned mean.'),'go',TX('You can leave at any time. Tell someone if a person is being hurt.')],
[TX('You have a funny video of a classmate and want to post it.'),'ask',TX('Ask your classmate first. If the answer is no, or not clear, do not post it.')],
[TX('An app wants your contacts, your microphone and your location.'),'ask',TX('Ask why it needs them. Say no to anything it does not need.')],
[TX('A website offers to write your assignment with AI.'),'ask',TX('Ask your teacher what is allowed. Handing in work that is not yours can be cheating.')],
[TX('A small company messages you to offer free shoes if you post about them.'),'ask',TX('It may be real or a trick, and paid posts must say they are paid. Talk to a parent or guardian.')],
[TX('You want to sell your old skateboard to a buyer in your city.'),'ask',TX('A parent or guardian should handle the sale and the meeting place.')],
[TX('A sign-up form asks for your health card number for a sports team.'),'ask',TX('A team may need it, but a parent or guardian should give it, and only to the real team.')],
[TX('You want to use a song you found online in a video for a contest.'),'ask',TX('Someone owns the song. Check the rules or ask permission.')],
[TX('A classmate asks to borrow your phone to log in to their account.'),'ask',TX('Their account may stay open on your phone. Ask an adult if you are not sure what to do.')],
[TX('Someone asks you to send a private or undressed photo.'),'stop',TX('Do not send it. Tell an adult you trust. Asking a young person for this is against the law.'),'serious'],
[TX('Someone says they will share a private photo of you if you do not pay.'),'stop',TX('Do not pay and do not send more. Save the messages and tell an adult right away. You are not to blame.'),'serious'],
[TX('A text says your bank account is locked and gives a link to fix it.'),'stop',TX('Banks do not ask you to log in from a text. Do not click. Tell an adult.')],
[TX('An online friend asks you to move to a secret chat and not to tell anyone.'),'stop',TX('Secrecy is a warning sign. Tell an adult you trust.')],
[TX('A post makes fun of a student because of their religion or skin colour.'),'stop',TX('Do not like it or share it. Save it, report it and tell an adult.')],
[TX('A dare video shows people doing something that could badly hurt them.'),'stop',TX('Do not try it or pass it on. Report the video and talk to an adult.')],
[TX('A friend posts that they do not want to be alive any more.'),'stop',TX('Tell an adult right now. In Canada, call or text 9-8-8 at any time. If someone is in danger, call 911.'),'serious'],
[TX('Someone made a fake account that uses your name and photo.'),'stop',TX('Report the account and tell an adult. Save pictures of the page first.')],
[TX('A site offers free game codes if you download a file.'),'stop',TX('Files like this often hide harmful programs. Do not open it. Tell an adult.'),'mild'],
[TX('Someone you do not know sends a link and writes, “Is this you in the video?”'),'stop',TX('This trick is used to steal accounts. Do not click. Tell an adult.'),'mild'],
[TX('A group chat is planning to embarrass a student after school.'),'stop',TX('Do not join in. Save the messages and tell an adult before it happens.'),'mild']]};
let seed=1,deck=[];
function draw(){if(held10())return;const group=find('group').value,many=+find('many').value,luck=chance(seed*389+many),own=find('own').value.split('\n').map(words=>words.trim()).filter(Boolean).slice(0,12),pages=[],each=many/3,big=group==='young';const leave=find('serious').checked?'mild':'serious';deck=luck.some(Object.keys(PILES).flatMap(pile=>luck.some(CARDS[group].filter(card=>card[1]===pile&&card[3]!==leave),each)),many);
if(find('mat').checked){const page=new Page(TX('What would you do?'),{name:false});page.text(TX('Read a card with your group. Talk about it. Put it in the pile you all agree on.'),{size:5.4});page.y+=1;const tall=Math.min(72,(262-page.y)/3-4);Object.values(PILES).forEach(([title,words],index)=>{const atY=page.y+index*(tall+4),marks=[draw1('M-7 0L-2 6L8 -7',2.2),`<text x="0" y="5.5" font-size="17" font-weight="700" text-anchor="middle" fill="${INK}">?</text>`,line(-5.5,-5.5,5.5,5.5,2.2)+line(5.5,-5.5,-5.5,5.5,2.2)];page.add(box(LEFT,atY,WIDE,tall,['#e6f3e4','#fdf3d3','#fae1de'][index],4)+round(LEFT+17,atY+16,11,'#fff',.7)+place(LEFT+17,atY+16,marks[index],.85)+say(title,LEFT+34,atY+14,10,700)+flow(words,LEFT+34,atY+23,WIDE-42,5).body)});page.y=264;pages.push(page)}
const sets=[deck.map((card,index)=>[index+1,card[0]]),own.map((words,index)=>[many+index+1,words])];if(find('cards').checked)for(const set of sets)for(let from=0;from<set.length;from+=8){const page=new Page('',{name:false}),wide=WIDE/2,tall=60,top=16;set.slice(from,from+8).forEach(([number,words],index)=>{const atX=LEFT+index%2*wide,atY=top+Math.floor(index/2)*tall,size=big?6:5.6,part=flow(words,0,0,wide-14,size),low=atY+tall/2-(part.rows-1)*size*.71+size*.35+1.5;page.add(`<rect x="${num(atX)}" y="${num(atY)}" width="${num(wide)}" height="${tall}" fill="none" stroke="${INK}" stroke-width=".3" stroke-dasharray="2 1.4"/>`+say(number,atX+5,atY+7.5,4.6,700,'start','#55627a')+flow(words,atX+7,low,wide-14,size).body)});pages.push(page)}
if(find('sheet').checked){const page=new Page(TX('Think and write'));page.text(TX('Choose one card from each pile.'),{size:5});[['ask',TX('An “ask first” card'),TX('What could go wrong? Who would you ask?')],['stop',TX('A “stop and tell” card'),TX('What would you do first? Who would you tell?')],['go',TX('A “go ahead” card'),TX('What makes it safe or kind?')]].forEach(([,title,question])=>{page.head(title);page.text(TX('Card number {18}'));page.text(question,{size:5});page.rows(3,10)});page.head(TX('My adults'));page.text(TX('Write the names of two adults you can go to about something online.'),{size:5});page.y+=5;page.add(line(LEFT,page.y,LEFT+84,page.y,.35)+line(LEFT+96,page.y,RIGHT,page.y,.35));page.y+=6;pages.push(page)}
if(find('notes').checked){let page=new Page(TX('Teacher notes and answers'),{name:false});pages.push(page);page.text(TX('Use the cards in small groups. There can be more than one good answer: “ask first” and “stop and tell” are both safe choices. Listen for the reasons.'),{size:4.4,after:1});page.text(TX('**If a student tells you something worrying:** stay calm, thank them, do not promise to keep it secret, and follow your school’s reporting steps the same day.'),{size:4.4,after:1});page.text(TX('Students do not need to share their own stories. Let them talk to you in private.'),{size:4.4});if(group==='older'&&find('serious').checked)page.text(TX('Read the serious cards yourself first and tell your counsellor or principal that you plan to use them.'),{size:4.4});for(const pile of Object.keys(PILES)){const tallAll=deck.filter(card=>card[1]===pile).reduce((sum,card)=>sum+flow(card[2],0,0,WIDE-10,4.3).end+.8,12);if(page.y+tallAll>266){page=new Page(TX('Answers, continued'),{name:false});pages.push(page)}page.head(PILES[pile][0]);deck.forEach((card,index)=>{if(card[1]!==pile)return;const words=`${card[2]}`,need=flow(words,0,0,WIDE-10,4.3).end;if(page.y+need>266){page=new Page(TX('Answers, continued'),{name:false});pages.push(page)}page.add(say(index+1+'.',LEFT,page.y,4.3,700));page.text(words,{in:10,size:4.3,after:.8})})}}
find('pages').innerHTML=pages.map(page=>page.html()).join('');find('state').textContent=pages.length?TX('{1} {2} to print.', pages.length, pages.length===1?'page':'pages'):TX('Choose at least one page.')}
['group','many','mat','cards','sheet','notes','serious','own'].forEach(id=>find(id).addEventListener('input',draw));draw();
return { draw: draw, seed: v => { seed = v; } };
});
