    /**
     * V11.8: a story for each letter: 26 very short stories to read aloud, each with many words that begin with the usual sound of its letter
     * (x: that end with it). One page for each letter, and a page for the teacher. The stories are ours. They are built on the sounds of English,
     * so they stay English in every language of the app; the settings and the teacher's page are translated.
     */
    (() => {
      const { en } = PUNCT, own = text => (text === '' || I18N.cur === 'en' ? text : en(text)), READ = 'letterstories-read';
      // i18n-skip-start
      // letter, title, the picture, a word with the sound, the story, three questions, words to choose from (those with the sound first, then four without it)
      const STORIES = [
        ['A', 'Anton and the Apple', 'ant', 'apple', ['Anton was an ant who never asked for help. One day he found an apple in the grass. It was as big as a hill.',
          '“I can take it home,” said Anton. He pushed. He pulled. He got angry at it. The apple just sat there.',
          'Anton looked at his six tired legs. Then he looked at the ants walking past. “Can I ask you something?” he said. “Can you help?”',
          '“At last!” said Abby Ant, and she called ten more ants. They pushed and pulled, and the apple began to roll. It rolled right past the ant hill and down to the pond. Plop!',
          'Anton had to laugh. “That is not an apple,” he said. “That is a boat!” And the ants sailed it all afternoon.'],
          ['What did Anton find in the grass?', 'Why did Anton need help?', 'When did somebody help you? What did you do together?'], ['ant', 'apple', 'ask', 'angry'], ['grass', 'pond', 'legs', 'roll']],
        ['B', 'Bruna and the Birthday Bun', 'bear', 'bear', ['Bruna the bear baked a big berry bun. It was for her brother Ben’s birthday.',
          'Bruna put the bun in a basket and set off. Sniff, sniff. “Just one bite,” she said. She took a bite by the bridge. She took a bite at the bus stop. She took a bigger bite behind the barn.',
          'When Bruna got to Ben’s door, the basket was almost empty. “Oh, Ben,” she said. “I ate your birthday bun. Only this bit is left.”',
          'Ben looked at the bit of bun. Then he pulled a box from behind his back. In it was half a banana cake. “I baked this for us,” said Ben. “It was a whole cake at breakfast.”',
          'The two bears sat on a bench and shared the best bits.'],
          ['Who was the bun for?', 'How did Bruna feel when she got to Ben’s door?', 'What had Ben done to his cake? How do you know?'], ['bear', 'bun', 'basket', 'bus'], ['door', 'cake', 'left', 'sniff']],
        ['C', 'Cora Catches a Cold', 'cow', 'cow', ['Every morning, Cora the cow called out a great big moo, and the whole farm woke up. Then Cora caught a cold. She opened her mouth, and out came a croak.',
          '“Cora cannot call!” cried the crow. “Nobody will get up!”',
          'The cat had a clever idea. She climbed up on a can. The crow carried a cup. The calf came with a cooking pot. Clang! Clatter! Crash! The farmer ran out with one sock on.',
          'The next day, Cora’s moo came back. She took a deep breath. Then she looked behind her. There stood the cat, the crow and the calf, with the can, the cup and the cooking pot.',
          'MOO! Clang! Clatter! Crash! It was the best band in the country.'],
          ['What was wrong with Cora?', 'How did the animals wake up the farm?', 'What could you use to make music at home?'], ['cow', 'cat', 'cup', 'crow'], ['farm', 'moo', 'sock', 'band']],
        ['D', 'Diego and the Duck', 'duck', 'duck', ['Ding-dong! Diego opened the door. There stood a duck. It was damp from its beak to its tail.',
          '“Do you want dinner?” said Diego. He put down a dish of corn. The duck did not eat. “Do you want to dance?” Diego did a silly dance. The duck did not dance. It walked down the steps and looked back.',
          'So Diego followed the duck down the path to the ditch. In the ditch was a deep hole, and in the hole was a tiny duckling. “Oh dear,” said Diego. He lay down, reached in and lifted the duckling out.',
          'The next day: ding-dong! There stood the duck, with ten ducklings in a row. “Dinner?” asked Diego. The ducks did not eat. “Dance?” asked Diego.',
          'And this time, everyone danced.'],
          ['Who was at the door?', 'Why did the duck not want dinner?', 'Can you do a silly dance? Show us!'], ['duck', 'door', 'dish', 'dance'], ['corn', 'path', 'tail', 'hole']],
        ['E', 'Etta and the Eggs', 'elephant', 'egg', ['Etta the elephant had a basket of eggs for her grandma, who lived at the top of a tall building.',
          'Etta got in the elevator. A pig entered. A goat entered, and then six mice. The elevator went up one floor and stopped. Beep! TOO FULL! “I can take the stairs,” said Etta, and she went out by the exit.',
          'Step, step, step. The eggs began to wobble. “I will never get to the end,” said Etta.',
          'Then she heard feet. The pig was behind her, and so was everyone else. “An empty elevator is no fun,” said the pig. “Let us carry the eggs.”',
          'At the top, Grandma opened the door. She looked at the eggs and at everyone. “Excellent!” she said. “I will get the extra big pan.”'],
          ['Why did the elevator stop?', 'Why did the others get out too?', 'What did they all do next, do you think?'], ['egg', 'elephant', 'elevator', 'end'], ['pig', 'stairs', 'pan', 'floor']],
        ['F', 'Finn and the Fog', 'frog', 'frog', ['The pond was full of fog. Finn the frog could not see his own feet.',
          '“I will find my friends,” said Finn. He took five hops. He fell on something flat and furry.',
          '“Are you a fence?” asked Finn. “No,” said a voice. “Are you a field?” “No,” said the voice. “Are you a fallen tree with fur on it?” “No,” said the voice. “And your feet are freezing.”',
          'Then the fog began to fade. First Finn saw two ears. Then he saw a fluffy tail. Finn was sitting on the face of a fox! “Good morning,” said the fox. “May I have my face back?”',
          'Finn laughed so hard that he fell off. The fox laughed too. Now, on foggy days, Finn always has a friend to sit on.'],
          ['Why could Finn not see?', 'What was the flat, furry thing?', 'How would you feel if a frog sat on your face?'], ['frog', 'fog', 'fox', 'feet'], ['voice', 'hops', 'ears', 'tree']],
        ['G', 'Gus and the Garden Gate', 'goat', 'goat', ['Behind the green gate was a garden full of grapes. Gus the goat wanted those grapes. But a grey goose stood guard. “No goats,” said the goose.',
          'Gus went home. He got some big glasses and a gold hat. Then he came back. “Good day,” said Gus. “I am a goose.”',
          '“Good,” said the goose. “What do geese say?” Gus gulped. “Gaa?” he said.',
          'The goose began to giggle. She giggled until she had to sit down on the grass. “You are a very bad goose,” she said. “Why did you not just ask?”',
          'So Gus took off the glasses and asked for some grapes, please. The goose opened the gate. Now two good friends guard the garden. One of them says honk. The other one says gaa.'],
          ['What did Gus want?', 'How did the goose know that Gus was not a goose?', 'What is a good way to ask for something?'], ['goat', 'gate', 'goose', 'grapes'], ['hat', 'home', 'honk', 'sit']],
        ['H', 'Hattie Has the Hiccups', 'horse', 'horse', ['Hattie the horse had the hiccups. Hic! Every time she hiccuped, she hopped.',
          '“Hold your breath,” said the hen. Hattie held her breath. Hic! Hop! “Hang your head down,” said the hog. Hattie hung her head. Hic! Hop! “Hum,” said the hamster. Hattie hummed. Hic! Hop!',
          '“How can I go to the horse show?” said Hattie.',
          'At the show there was a high, high hedge. No horse had ever hopped over it. Hattie ran as hard as she could. She looked at the hedge. It was too high! Then... HIC! Up, up and over she went.',
          '“Hurray!” called the hen, the hog and the hamster. Hattie was so happy that her hiccups were gone. It was very quiet. “Hic,” said the hen.'],
          ['What did Hattie do every time she hiccuped?', 'How did the hiccups help Hattie?', 'What do you do when you have the hiccups?'], ['horse', 'hen', 'hop', 'head'], ['show', 'quiet', 'breath', 'time']],
        ['I', 'Izzy and the Itch', 'inchworm', 'insect', ['Izzy the inchworm was so little that the other insects did not invite her to play. “What can an inchworm do?” they said.',
          'One day Big Beetle began to wiggle. “I itch!” he said. “It is in the middle of my back, and I cannot reach it!” The ants tried to help. Impossible. The ladybugs tried to help. Impossible.',
          'Izzy inched in. “Is it here?” “An inch up,” said Big Beetle. “Is it here?” “An inch to the left.” “Is it HERE?” “Aaah,” said Big Beetle. “That is it!”',
          '“Incredible,” said the ants. “Interesting,” said the ladybugs. “When you have time, we itch too.”',
          'Now the insects invite Izzy to everything. It is important to have an inchworm. You never know when you will itch.'],
          ['Where was the itch?', 'Why could Izzy help when the others could not?', 'What are you good at because you are small?'], ['insect', 'itch', 'inch', 'invite'], ['back', 'left', 'ladybug', 'reach']],
        ['J', 'Jia and the Jar of Jam', 'jam', 'jam', ['Jia wanted jam on her toast, but the lid on the jar was stuck. She turned it and turned it. It would not move.',
          'Her cousin Jun took off his jacket. He turned the lid until his face was red. It would not move. Joe jogged in from next door. Joe could juggle. Joe could jump over a bench. But Joe could not open the jar.',
          '“This is no joke,” said Jia. “My toast is cold.”',
          'Then Jojo climbed up on a chair. Jojo was just three. She looked at the jar. She turned the lid the other way. Pop!',
          'Nobody said a word. “Jam!” said Jojo. They had jam on toast and a jug of juice. And now, when something in that house is jammed, they just call Jojo.'],
          ['What was stuck?', 'What did Jojo do that nobody else did?', 'When did you solve a problem for a bigger person?'], ['jam', 'jar', 'jug', 'jacket'], ['lid', 'toast', 'word', 'chair']],
        ['K', 'Kofi and the Kite', 'kite', 'kite', ['Kofi made a kite in the kitchen. He painted a king on it and gave it a long tail.',
          'Up went the king, and into the top of a tree. There it stuck. The tree was too tall for a kid to climb.',
          'A kitten came by. She liked the look of that tail. Up she went, as high as the king. Then she looked down. “Mew,” said the kitten. Now a kite and a kitten were stuck.',
          '“Keep still,” said Kofi in his kindest voice. He pulled the string, very slowly. The kitten kept hold of the tail. The wind filled the kite, and down they came, right into his arms.',
          'Kofi gave the kite a pat and the kitten a kiss. Or was it the other way around?'],
          ['What picture was on the kite?', 'Why did the kitten go up the tree?', 'What would you paint on a kite?'], ['kite', 'king', 'kitten', 'kiss'], ['wind', 'string', 'arms', 'top']],
        ['L', 'Lars Is Too Loud', 'lion', 'lion', ['Lars the lion was lonely. He liked to say hello, but his hello was so loud that everyone left.',
          'So Lars wrote a letter. “Please come for lunch. I am loud, but I like you. Love, Lars.” He left one by the lake and one on a log.',
          'At lunch time, Lars laid the table. He lit the lamp. He looked left. He looked right. Nobody came.',
          'Then he heard a little knock. It was a lamb with a lemon cake. Behind her came a lizard and a ladybug. The lizard told a joke, and Lars forgot to be quiet. He laughed! Leaves fell off the trees. The lamp fell over.',
          'Lars put his paws over his mouth. Nobody left. “Lovely,” said the lamb. “Can you do it a little louder?”'],
          ['Why was Lars lonely?', 'What did Lars write in his letter?', 'What would you write to somebody you want to meet?'], ['lion', 'letter', 'lamp', 'log'], ['table', 'paws', 'joke', 'mouth']],
        ['M', 'Mila and the Moose', 'mouse', 'mouse', ['Mila the mouse lived under a mat. On Monday, a moose moved in upstairs. March, march, march went the moose, all night long. Mila could not sleep.',
          'At midnight, Mila was mad. She marched up the stairs. “Must you march?” she said.',
          'The moose looked at his feet. “I miss my mother,” he said. “My new room is so big. I march to make some noise.”',
          'Mila was not mad any more. She made him a mug of warm milk with a marshmallow in it. They talked until the moon went down. Then the moose put his head on the mat and fell asleep.',
          'Mmmmm-rrrr! Mmmmm-rrrr! The moose was much louder when he snored. Mila did not mind. Well, not much.'],
          ['Why could Mila not sleep?', 'Why did the moose march?', 'What helps you when you miss somebody?'], ['mouse', 'moose', 'milk', 'moon'], ['stairs', 'night', 'warm', 'sleep']],
        ['N', 'Noor and the Nest in the Net', 'nest', 'nest', ['Noor was nine. Every day at noon, Noor and her neighbours played basketball in the yard.',
          'One day in spring, Noor looked up. There was a nest in the net! A robin looked down at her. “No game now,” said Noor. “Not until the babies can fly.”',
          '“But that will take weeks!” said the neighbours. Nobody was happy.',
          'Next, Noor had a neat idea. She nailed an old bucket to the fence, nice and low. It was not a net, but now the little ones could play too. It was the noisiest game they had ever had.',
          'At last the nest was empty. Noor ran to get her ball. She looked up, and she began to laugh. There was a new nest in the other net.'],
          ['What was in the net?', 'Why did Noor stop the game?', 'What new game did they play?'], ['nest', 'net', 'nine', 'noon'], ['ball', 'robin', 'fence', 'spring']],
        ['O', 'Oscar and the Odd Boot', 'octopus', 'octopus', ['Oscar the octopus had seven blue boots on, and one odd boot. The odd boot was green.',
          '“That looks odd,” said Oscar. He took it off. Now he had a cold foot. He put it on. Off. On. Off. On. This went on until October.',
          'Then an otter swam by. The otter had three green boots on, and one odd boot. It was blue! So off came the odd boots, and they swapped.',
          'Now Oscar had eight blue boots on. The otter had four green boots on. They looked down. “Hmm,” said Oscar. “Hmm,” said the otter. “How dull.”',
          'Off came the boots again. And now, at the bottom of the sea, the octopus and the otter often go for a walk, in very odd boots.'],
          ['What colour was Oscar’s odd boot?', 'Why did Oscar and the otter swap back?', 'What do you like that is a little bit odd?'], ['octopus', 'otter', 'October', 'odd'], ['blue', 'foot', 'sea', 'walk']],
        ['P', 'Priya and the Pancake', 'flip', 'pan', ['Priya and Papa made pancakes. “Watch this,” said Priya. She gave the pan a push. Up went the pancake!',
          'Priya held out the pan. Papa waited. The puppy waited. The pancake did not come down.',
          'They looked up. The pancake was stuck to the pink paint. “It needs a poke,” said Papa. He poked it with a broom. “It needs pepper,” said Priya, “to make it sneeze.” The pancake did not sneeze. The pancake stayed put.',
          'At six o’clock, people came for a party. Papa put on his purple hat. He picked up a pile of plates. “Please sit down,” said Papa. PLOP!',
          'The pancake was on top of Papa. Nobody spoke. The puppy licked her lips. She had been so patient, and Papa made a perfect plate.'],
          ['Where did the pancake go?', 'How did Priya and Papa try to get it down?', 'Who ate the pancake in the end?'], ['pan', 'pancake', 'puppy', 'party'], ['broom', 'hat', 'lips', 'sneeze']],
        ['Q', 'Quinn and the Queen’s Quilt', 'queen', 'queen', ['The queen could not sleep. “Quick!” she said. “Call Quinn, the quilt maker.”',
          'Quinn made a quilt. It was quite thick and quite soft. The queen lay down. The queen got up. “Not that quilt,” she said. Quinn made a second quilt, then a third. Still no sleep.',
          'Quinn was about to quit. But first, Quinn had a question. “Is it quiet in here at night?” “Quiet?” said the queen. “No! All I hear is quack, quack, quack.”',
          'Quinn looked under the bed. There sat a duck with cold feet. Quinn cut a quarter off the quilt and put it over the duck. “Quack,” said the duck, very quietly, and shut its eyes.',
          'At last the queen could sleep. And Quinn? They were asleep on the pile of quilts.'],
          ['What was under the bed?', 'What question did Quinn ask?', 'What helps you to fall asleep?'], ['queen', 'quilt', 'quack', 'quiet'], ['duck', 'bed', 'cold', 'eyes']],
        ['R', 'Ravi and the Robot', 'robot', 'robot', ['Ravi’s room was a mess, so he made a robot. It was red and round. “Robot,” said Ravi, “please remove the rubbish from my room.” “Right,” said the robot, and it rolled off.',
          'When Ravi got home, the room was tidy. But his rocks were gone! “My rocks are not rubbish!” said Ravi. “Some are really rare!” The robot had put them outside, in the rain.',
          'Robots can rust in the rain. This robot did not care. It rolled right out and reached into every puddle. It came back with a rattle, a squeak and every rock.',
          'Ravi rubbed the robot dry with a rag. “Thank you,” he said. “I should have told you about rocks.”',
          'Now the robot has a red raincoat, and a rock of its own.'],
          ['What did the robot take away?', 'Why did the robot go out in the rain?', 'What do you have that looks like rubbish but is not?'], ['robot', 'rocks', 'rain', 'red'], ['dry', 'puddle', 'home', 'mess']],
        ['S', 'Suki Sets Off for the Sea', 'snail', 'sun', ['Suki the snail wanted to see the sea. “The sea is so far,” said the spider, “and you are so slow.” Suki set off on Saturday.',
          'On Sunday, she slid past the swing. Six days later, she could still see it. Suki sat down and sighed. “I am too slow,” she said. “I will never see the sea.”',
          'That night it rained. In the morning, there was soft sand under Suki, and sparkling water in the sun. “The sea!” said Suki. “It is splendid!”',
          'The spider came to look. It was a puddle in the sandbox. The spider began to say so. Then it saw Suki’s smile.',
          '“So this is the sea,” said the spider. And they sat side by side in the sun and watched a leaf sail by.'],
          ['What did Suki want to see?', 'What was the “sea” really?', 'Why did the spider not tell Suki?'], ['snail', 'sea', 'sun', 'sand'], ['leaf', 'water', 'far', 'morning']],
        ['T', 'Tariq and the Tapping', 'tent', 'tent', ['Tariq put up a tent in the yard. It took two tall poles and ten bits of tape. At last he was tucked in. It was dark and very quiet.',
          'Tap. Tap. Tap. “Who is it?” said Tariq in a tiny voice. He turned on his flashlight. He tiptoed to the door of the tent and took a look.',
          'It was Teta, his grandmother. She had tea and a tower of toast. “My bed is too quiet,” said Teta. “May I come in?”',
          'They told tall tales until ten o’clock. Tap. Tap. Tap. Tariq looked at Teta. Teta looked at Tariq. They turned on the flashlight.',
          'It was a turtle. The turtle looked at the tent. The turtle looked at the toast. “Take a seat,” said Teta.'],
          ['Who tapped on the tent first?', 'What did the turtle want, do you think?', 'Where would you like to sleep for one night?'], ['tent', 'toast', 'turtle', 'ten'], ['yard', 'flashlight', 'seat', 'dark']],
        ['U', 'Umber and the Umbrella', 'umbrella', 'umbrella', ['Umber was a small brown pup who did not like rain. When it rained, he hid under the bed. “Up, up,” said Uncle Bo. “Let us go out.” Umber was unhappy.',
          'So Uncle Bo got his ugly old umbrella. Umber peeked out. What was that? He crept under the umbrella. It was dry under there! Umber and Uncle Bo went up the hill.',
          'Whoosh! The wind turned the umbrella upside down. “Uh-oh,” said Uncle Bo. He was upset.',
          'But the umbrella was filling up with rain. It was not an umbrella now. It was a tub! Umber jumped in. Splash!',
          'Uncle Bo laughed until his hat fell off. And now, when it rains, Umber is the first one up. He sits by the door until Uncle Bo unlocks it.'],
          ['Where did Umber hide when it rained?', 'What happened to the umbrella?', 'What do you like to do in the rain?'], ['umbrella', 'up', 'under', 'uncle'], ['tub', 'pup', 'hill', 'brown']],
        ['V', 'Vikram and the Very Slow Van', 'van', 'van', ['Vikram had a van full of vegetables. He drove it to every village in the valley. It was a very old van. It did not go vroom. It went vip, vip, vip.',
          'One day, on a very high hill, the van went vip and stopped. “Vroom?” said Vikram. The van did not move. The vegetables were too heavy.',
          'But Vikram had a very loud voice. “Vegetables!” he sang. “Very good vegetables!” His voice went all over the valley. A vet came up in a velvet vest. A man came with a violin. Soon the whole village was visiting the van.',
          'By noon, there were no vegetables left. The van was empty. The van was light. Vikram turned the key.',
          'VROOM! said the van. And up the hill it went.'],
          ['What was in the van?', 'Why did the van stop on the hill?', 'Why could the van go again in the end?'], ['van', 'vet', 'violin', 'vest'], ['key', 'move', 'light', 'full']],
        ['W', 'Wei and the Wobbly Wagon', 'pulled', 'wagon', ['Wei won a watermelon at the fair. She put it in her wagon and set off for home. Wobble, wobble, wobble went the wagon.',
          'At the top of the hill, Wei stopped to wave to a friend. The wagon did not wait. “Wait!” called Wei.',
          'The wagon went past a woman washing her windows. “Wait!” she called, and she ran too. It went past a man with a wet dog. “Woof!” They ran too. Soon half the town was running after a watermelon.',
          'WHAM! The wagon hit a wall. The watermelon went up, came down, and split into wide, wet slices.',
          'Everyone looked at Wei. Wei looked at the slices. She counted them. She counted the people. “Well,” said Wei, “we were going to cut it anyway.”'],
          ['What did Wei win?', 'Who ran after the wagon?', 'What did Wei do with the slices, do you think?'], ['wagon', 'watermelon', 'wall', 'wet'], ['dog', 'fair', 'slices', 'friend']],
        ['X', 'Dax and the Big Box', 'fox', 'fox', ['Dax the fox had a big box. “This is not a box,” said Dax. “This is a boat.”',
          'An ox came by and got in. Six ducks got in, and one had a sax. It was quite a mix for one box.',
          'Rip! The sides fell down. The box was flat. Nobody spoke. “My boat,” said Dax.',
          '“We can fix it,” said the ox. “I have wax.” “You cannot fix a box with wax,” said Dax. But the six ducks rubbed wax on the box and pushed it to the top of the hill.',
          'Zoom! Down went the fox, the ox and all six ducks. The sax went toot. At the bottom, Dax laughed and laughed. “This is not a boat,” he said. “This is a sled. Again!”'],
          ['Who got into the box?', 'What did the wax do?', 'What could you make from a big box?'], ['fox', 'box', 'six', 'ox'], ['duck', 'boat', 'flat', 'sled']],
        ['Y', 'Yara Is Not Sleepy', 'yoyo', 'yo-yo', ['“Bedtime,” said Mama. “Not yet!” said Yara the yak. She ran around the yard. She played with her yellow yo-yo. She yelled at the moon. “You look sleepy,” said Mama. “I do not,” said Yara.',
          'Then the goose next door yawned. It was a big yawn. Yara’s mouth began to open. “Yaaa...” “Was that a yawn?” asked Mama. “No,” said Yara. “I was going to say yogurt.”',
          '“Yaaa...” “And that?” “Yarn,” said Yara. “Yaaa...” “And that?” “Yesterday,” said Yara.',
          'Mama did not answer. Mama was asleep. The goose was asleep too. “Yes!” said Yara. “I win.” She lay down, just for a minute. “I am not sl... yaaawn.”',
          'Good night, Yara. And you? Did you yawn yet?'],
          ['What did Yara play with?', 'What did Yara say when her mouth began to open?', 'Did you yawn? Who yawned first?'], ['yak', 'yo-yo', 'yellow', 'yawn'], ['goose', 'minute', 'open', 'win']],
        ['Z', 'Zuri and the Zigzags', 'zebra', 'zebra', ['All the zebras had straight stripes. Zuri the zebra had zigzags. Zig, zag, zig, zag, from her nose to her tail.',
          'When they played hide-and-seek, Zuri was found first. Every time! “I wish I had a zipper,” said Zuri. “I would zip off my zigzags.”',
          'One day the wind blew, and the dust flew up. Zoom! All the zebras ran in zany circles. When it was over, little Zeb could not find his mother. He looked at one zebra, and the next, and the next. Straight stripes, straight stripes, straight stripes.',
          'Then he saw it. Zig, zag, zig, zag! “Zuri!” Zeb zoomed to her side, and Zuri walked him home.',
          'Zuri never asked for a zipper again. Now, when a zebra is lost, they all say: look for the zigzags.'],
          ['How was Zuri not like the other zebras?', 'How did Zeb find Zuri?', 'What is special about you?'], ['zebra', 'zipper', 'zoom', 'zigzag'], ['dust', 'nose', 'stripes', 'lost']]
      ].map(([letter, title, pic, like, story, ask, right, wrong]) => ({ letter, title, pic, like, story, ask, right, wrong }));
      // words of the stories that begin with the letter but not with its sound here: they are never marked
      const OTHER = { A: 'a all', I: 'i', O: 'of one', S: 'she', T: 'the there then they that this', W: 'one who' };
      // an inchworm, a pancake above its pan, and a wagon with a watermelon, drawn like the other pictures
      const OWN_PICS = { inchworm: [['p', 'M4 84C24 74 76 74 96 84C76 92 24 92 4 84Z', 'G'], ['t', 'M16 74H26C40 74 34 30 50 30C66 30 60 74 74 74H80', 'Y', 13], ['c', 82, 66, 12, 'Y'], ['l', 'M78 55L74 44M87 55L92 45'], ['c', 79, 64, 2, 'K', 'n'], ['c', 87, 64, 2, 'K', 'n'], ['l', 'M78 70C81 74 85 74 88 70', 'K', 2.6]],
        flip: [['t', 'M74 74L95 66', 'N', 6], ['p', 'M8 72C9 88 22 94 42 94C62 94 75 88 76 72Z', 'S'], ['e', 42, 72, 34, 8, 0, 'S'], ['e', 44, 33, 29, 11, -12, 'N'], ['e', 44, 27, 29, 11, -12, 'T'], ['p', 'M38 22L50 19L53 26L41 29Z', 'Y'], ['l', 'M26 50V59M44 47V57M62 45V55', 'K', 2.8]],
        pulled: [['l', 'M80 62L93 34M86 31L99 37', 'K', 4.6], ['e', 44, 36, 29, 19, 0, 'G'], ['l', 'M30 22C25 32 25 40 28 50M44 18V52M58 22C63 32 63 40 60 50', 'D', 4], ['p', 'M8 48H81V71H8Z', 'R'], ['c', 25, 79, 12, 'W'], ['c', 25, 79, 4, 'K'], ['c', 64, 79, 12, 'W'], ['c', 64, 79, 4, 'K']] };
      const ENDS = 'X', LETTERS = STORIES.map(one => one.letter), HEADS = { talk: 'Talk about the story', find: 'Find the words', trace: 'Trace the letters. Then write your own.', draw: 'Draw a picture of the story.' };
      const starts = one => (one.letter === ENDS ? 'end' : 'begin'), listen = one => (one.letter === ENDS ? 'The letter X is special. Listen for its sound at the **end** of words, as in **fox**.' : one.letter === 'Q' ? 'Q and U go together. Listen for their sound in **queen**.' : `Listen for the first sound in **${one.like}**.`);
      const findIn = one => `Which words ${starts(one)} like **${one.like}**?`, TAGS = 'class animals', RING = ' Circle them.', TICK = ' Tick them.', ABOUT = 'all';
      const hasSound = (one, word) => { const low = word.toLowerCase().replace(/’s$/, ''); return one.letter === ENDS ? low.endsWith('x') : low.startsWith(one.letter.toLowerCase()) && !(OTHER[one.letter] || '').split(' ').includes(low); };
      const WORD = /\p{L}+(?:[’-]\p{L}+)*/gu, marked = (one, text) => text.replace(WORD, word => (hasSound(one, word) ? `**${word}**` : word));
      // every word of the story with the sound, once, without the names
      const NAMES = 'Anton Abby Bruna Ben Cora Diego Etta Finn Gus Hattie Izzy Jia Jun Joe Jojo Kofi Lars Mila Noor Oscar Priya Quinn Ravi Suki Tariq Teta Umber Vikram Wei Dax Yara Zuri Zeb'.split(' ');
      const wordsOf = one => [...new Set(one.story.join(' ').match(WORD).map(word => word.replace(/’s$/, '')).filter(word => hasSound(one, word) && !NAMES.includes(word)).map(word => (/^(Monday|October|Saturday|Sunday)$/.test(word) ? word : word.toLowerCase())))].filter(word => !/^(yaaa|yaaawn|mmmmm-rrrr)$/.test(word)).sort((first, second) => first.localeCompare(second, 'en'));
      // the words to choose from, mixed in the same way each time
      const mixed = one => [0, 4, 5, 1, 6, 2, 3, 7].map(spot => [...one.right, ...one.wrong][(spot + one.letter.charCodeAt(0) * 3) % 8]);
      const picture = (one, midX, midY, size, look) => PICTURES.draw(OWN_PICS[one.pic] || one.pic, midX, midY, size, look);
      // printed letters as children learn them, from the strokes of the handwriting sheets
      const glyph = sign => hwWord(sign, 'print', PRINT_STYLES.zb);
      const wideOfSign = sign => { const all = glyph(sign).items.flatMap(({ glyph: own1 }) => own1.strokes.flatMap(stroke => (stroke.dot ? [stroke.dot] : stroke.pts))).map(point => point[0]); return [Math.min(...all), Math.max(...all)]; };
      function sign(letter, left, base, unit, thick, trace) {
        const [low] = wideOfSign(letter), at = point => `${(left + (point[0] - low) * unit).toFixed(2)} ${(base - point[1] * unit).toFixed(2)}`, ink = trace ? '#5d6a80' : '#1b2a41';
        return glyph(letter).items.flatMap(({ glyph: own1 }) => own1.strokes).map(stroke => (stroke.dot ? `<circle cx="${at(stroke.dot).split(' ')[0]}" cy="${at(stroke.dot).split(' ')[1]}" r="${(thick * (trace ? 0.8 : 0.75)).toFixed(2)}" fill="${ink}"/>`
          : `<path d="M${stroke.pts.map(at).join('L')}" fill="none" stroke="${ink}" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"${trace ? ` stroke-dasharray="${(unit * 0.12).toFixed(2)} ${(unit * 0.24).toFixed(2)}"` : ''}/>`)).join('');
      }
      const pair = one => [one.letter, one.letter.toLowerCase()].map(letter => { const [low, high] = wideOfSign(letter); return [letter, high - low]; });
      // both letters, large, in the middle of a space
      function large(one, left, base, wide, most) {
        const two = pair(one), all = two[0][1] + two[1][1], unit = Math.min(most, (wide - 4) / (all + 0.75)); let at = left + (wide - (all + 0.75) * unit) / 2;
        return two.map(([letter, room]) => { const body = sign(letter, at, base, unit, +(unit * 0.17).toFixed(2)); at += (room + 0.75) * unit; return body; }).join('');
      }
      // i18n-skip-end

      // the printed page of one letter: the story beside the letters, and below it the work on the left and a box to draw in on the right
      function sheet(K, one, o, named) {
        const { flow, say, line, box, LEFT, WIDE, wideOf, fitSize } = K, TALL = 224, LEAD = 1.36, said = o.marks ? one.story.map(text => marked(one, text)) : one.story;
        const put = (text, x, y, wide, size) => { const got = flow(own(text), x, y + size * 0.98, wide, size, 400, LEAD); return { body: got.body, end: y + got.rows * size * LEAD }; };
        const story = (x, y, wide, size) => { let body = ''; said.forEach(text => { const got = put(text, x, y, wide, size); body += got.body; y = got.end + size * 0.42; }); return { body, end: y }; };
        const fitted = (x, y, wide, size, low) => { let got = story(x, y, wide, size); while (got.end > low && size > 4) { size -= 0.1; got = story(x, y, wide, size); } return got; };
        const top = from => (named ? from + 9 : from), title = own(one.title), name = from => (named ? say(title, LEFT, from + 6, fitSize(title, 8, WIDE), 700) : '');
        // the questions, the words to choose from and the letters to trace, from y down
        const work = (y, wide, size, across, unit) => {
          let out = ''; const head = text => { out += say(own(text), LEFT, y + size * 1.2, size * 1.1, 700); y += size * 1.75; };
          head(HEADS.talk); one.ask.forEach((text, at) => { out += say(`${at + 1}.`, LEFT, y + size * 0.98, size, 700); const got = put(text, LEFT + size * 1.5, y, wide - size * 1.5, size); out += got.body; y = got.end + size * 0.2; }); y += size * 0.6;
          head(HEADS.find); const got = put(findIn(one) + RING, LEFT, y, wide, size); out += got.body; y = got.end + size * 1.8;
          const words = mixed(one), big = size * 1.25, typed = REF11.typed[READ] || {};
          for (let row = 0; row < words.length; row += across) {
            const some = words.slice(row, row + across), sizes = some.map(word => wideOf(word, big)), between = (wide - 6 - sizes.reduce((sum, room) => sum + room, 0)) / (across - 1); let at = LEFT + 3;
            some.forEach((word, spot) => { out += say(own(word), at, y, big) + (typed[REF11.blankOf('tick', own(word))] ? `<rect x="${(at - 2.2).toFixed(2)}" y="${(y - big * 1.05).toFixed(2)}" width="${(sizes[spot] + 4.4).toFixed(2)}" height="${(big * 1.5).toFixed(2)}" rx="4" fill="none" stroke="#1b2a41" stroke-width=".6"/>` : ''); at += sizes[spot] + between; }); y += big * 1.8;
          }
          y -= big * 0.7; head(HEADS.trace);
          pair(one).forEach(([letter, room], small) => {
            const base = y + unit * 2 + 1; out += line(LEFT, base - 2 * unit, LEFT + wide, base - 2 * unit, 0.28, '#7d93b5') + line(LEFT, base - unit, LEFT + wide, base - unit, 0.25, '#9db0cc', '2 1.6') + line(LEFT, base, LEFT + wide, base, 0.4, '#4e6a96') + (small ? line(LEFT, base + unit, LEFT + wide, base + unit, 0.2, '#ccd6e4') : '');
            let spot = LEFT + 3; for (let turn = 0; turn < 4; turn++) { out += sign(letter, spot, base, unit, turn ? 0.75 : 0.6, turn > 0); spot += (Math.max(room, 0.5) + 0.9) * unit; } y = base + (small ? unit : unit * 0.35);
          });
          return { body: out, end: y };
        };
        const canvas = (x, y, wide, tall) => { const got = put('**' + HEADS.draw + '**', x + 3, y + 2.6, wide - 6, 4.6); return box(x, y, wide, tall, '#fff', 2) + got.body; };
        // large print: the story on one page and the work on the next
        if (o.two) return [['draw', TALL, (left, from) => { const start = top(from); return name(from) + large(one, LEFT, start + 28, 90, 13) + picture(one, LEFT + 132, start + 21, 42, o.look) + put(listen(one), LEFT, start + 45, WIDE, 5).body + fitted(LEFT, start + 57, WIDE, 6.8, from + TALL).body; }],
          ['page'], ['draw', TALL, (left, from) => { const got = work(from, WIDE, 5.6, 8, 7); return got.body + canvas(LEFT, got.end + 5, WIDE, from + TALL - got.end - 5); }]];
        return [['draw', TALL, (left, from) => {
          const start = top(from), SIDE = 52, HALF = 102, below = work(0, HALF, 4.6, 4, 5.2), low = from + TALL - below.end - 5, told = fitted(LEFT + SIDE + 6, start + 1, WIDE - SIDE - 6, o.size, low), y = Math.max(told.end, start + 95) + 3, rest = work(y, HALF, 4.6, 4, 5.2);
          return name(from) + told.body + large(one, LEFT, start + 25, SIDE, 12) + picture(one, LEFT + SIDE / 2, start + 60, 40, o.look) + put(listen(one), LEFT + 1, start + 82, SIDE - 2, 4.2).body
            + line(LEFT, y - 2, LEFT + WIDE, y - 2, 0.3, '#9db0cc') + rest.body + canvas(LEFT + HALF + 5, y + 1.5, WIDE - HALF - 5, from + TALL - y - 1.5);
        }]];
      }
      // the same page on screen
      const onScreen = (one, o) => [
        ['draw', 46, (left, top) => large(one, left, top + 29, 90, 14) + picture(one, left + 128, top + 23, 44, o.look)],
        ['p', own(listen(one))], ...one.story.map(text => ['p', own(o.marks ? marked(one, text) : text)]),
        ['h', own(HEADS.talk)], ['steps', one.ask.map(own)], ['h', own(HEADS.find)], ['p', own(findIn(one) + TICK)], ['ticks', mixed(one).map(own), 4]
      ];
      REF11.make(1820, READ, 'A story for each letter', 'Very short stories to read aloud, one for each letter from A to Z, with many words that begin with its sound. Each page has the story, questions, words to find, the letter to trace and write, and a box to draw in. The stories are in English.',
        { group: 'letterStories', tags: TAGS, grades: 'K3', web: true }, [['stories', 'The stories']],
        [pSel('letter', 'The letter', 'A', [...LETTERS.map(letter => [letter, letter]), ['all', 'All 26 letters']]), pBool('marks', 'Words with the sound in bold', true), pSel('look', 'Pictures', 'colour', [['colour', 'In colour'], ['outline', 'Black and white, to colour in']])],
        (K, get) => {
          const now = get('letter'), list = now === ABOUT ? STORIES : STORIES.filter(one => one.letter === now), [first] = list, o = { marks: get('marks'), look: get('look') };
          const title = one => own(one.title), every = now === ABOUT, top = every ? 'A story for each letter' : title(first);
          if (!K.say) return { stories: [top, ['letters', LETTERS, now], ...list.flatMap((one, at) => [...(at ? [['rule']] : []), ...(every ? [['h', title(one)]] : []), ...onScreen(one, o)]), ['small', '**Print this page:** the drawing and tracing on it is done with a pencil, on paper.']] };
          o.size = get('printSize') === 'small' ? 4.4 : 5; o.two = get('printSize') === 'large';
          return { stories: [top, ...list.flatMap((one, at) => [...(at ? [['page']] : []), ...sheet(K, one, o, every)])] };
        });

      // for the teacher or the parent
      // i18n-skip-start
      const NOTSO = { A: 'acorn, all, about', C: 'city, chair', E: 'eel, eye, eleven', G: 'giraffe, gnome', H: 'hour, honest', I: 'ice, island', K: 'knee, knife', O: 'open, one, of', P: 'phone', S: 'shoe, sugar', T: 'the, thumb', U: 'unicorn, use', W: 'wrong, who', X: 'xylophone' };
      // i18n-skip-end
      REF11.make(1821, 'letterstories-teacher', 'A story for each letter: how to use it', 'For teachers and parents: how to read the letter stories aloud, questions for any story, the sound of each letter, and all the words to listen for.',
        { group: 'letterStories', tags: 'class', grades: 'K3', web: true }, [['use', 'How to use the stories'], ['questions', 'Questions for any story'], ['sounds', 'The sound of each letter'], ['words', 'All the words to listen for']], [],
        () => ({
          use: ['How to use the stories', ['p', 'There is one very short story for each letter from A to Z. It is made to be read aloud, so children can enjoy it before they can read. Each story has many words with the usual sound of its letter.'],
            ['h', 'Reading a story'], ['steps', ['Say the sound of the letter first. Keep it short and clean: b, not “buh”.', 'Read the story once, just for fun. Do not stop to teach.', 'Read it again, slowly. Children put up a hand, or touch their nose, each time they hear the sound.', 'Look at the words in bold together. Point to the letter and say the word.', 'Talk about the three questions. Many answers can be right.', 'Do the rest of the page: find the words, trace and write the letter, and draw a picture.']],
            ['h', 'Good to know'], ['dots', ['The stories can be read in any order. Follow the order in which your group learns the letters.', 'A, E, I, O and U have their short sound here, as in **apple**, **egg**, **insect**, **octopus** and **umbrella**.', 'C and G have their hard sound, as in **cat** and **goat**. Q comes with U, as in **queen**.', 'X is different. Almost no English word begins with the sound that we hear in **fox**, so in this story the sound is at the **end** of the words. That is why the hero is called Dax, and not by a name that begins with X.', 'In words such as **tree** and **drum**, many children hear “ch” and “j”. They are listening well. The stories for T and D leave such words out.', 'People do not all say a word in the same way. If a word has another sound where you live, leave it out.']],
            ['note', 'To let children find the words by themselves, turn off **Words with the sound in bold** on sheet 1820. The pictures can be printed in black and white, to colour in.']],
          questions: ['Questions for any story', ['h', 'Before you read'], ['dots', ['Look at the picture. Who or what is this story about?', 'What sound does this letter make? Which words do you know with that sound?', 'Does anybody here have a name with this letter?']],
            ['h', 'While you read'], ['dots', ['What do you think will happen next?', 'What would you do now?']],
            ['h', 'After you read'], ['dots', ['What went wrong? How did it get better?', 'How did the main character feel at the beginning? And at the end?', 'Who was kind in this story? What did they do?', 'Which part made you smile?', 'What could happen the next day?']],
            ['h', 'Things to do'], ['dots', ['Act it out. One person reads, and the others play the parts and make the noises.', 'Tell the story again with three drawings: the beginning, the trouble and the ending.', 'Go on a sound hunt. Find five things in the room that begin with the sound.', 'Make up a story together. Choose a name and five words with the same sound. Then something must go wrong.', 'Read two stories, and choose the letter that each word belongs to.']]],
          sounds: ['The sound of each letter', ['p', 'The words in the last column are written with the letter, but they have another sound. Words like these are not in bold in the stories.'], ['table', ['The letter', 'The title of the story', 'The sound in', 'Not the sound in'], [1.5, 5, 2.6, 3.6], STORIES.map(one => [own(one.letter + ' ' + one.letter.toLowerCase()), own(one.title), own(one.letter === ENDS ? 'fox' : one.like), own(NOTSO[one.letter] || '')])]],
          words: ['All the words to listen for', ['p', 'These are the words in bold in each story, without the names.'], ['table', ['The letter', 'Words'], [1.65, 11], STORIES.map(one => [own(one.letter + ' ' + one.letter.toLowerCase()), own(wordsOf(one).join(', '))])]]
        }));
    })();
