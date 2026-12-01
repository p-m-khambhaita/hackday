/* Still Here — original fictional first-person tales. No timed or scored tasks. */
(function () {
  'use strict';

  const prop = (id, label, kind, x, z, description, states = {}) => ({ id, label, kind, x, z, description, states });
  const action = (label, effects, response) => ({ label, effects, response });
  const frame = (title, text, art) => ({ title, text, art });

  const acts = [
    { id: 1, number: 'I', title: 'The quiet hours', summary: 'Nell’s home. Two afternoons, six months apart.', art: 'kitchen' },
    { id: 2, number: 'II', title: 'The distance between us', summary: 'A café and a greenhouse. Having a place is more than being present.', art: 'cafe' },
    { id: 3, number: 'III', title: 'What stays', summary: 'An optional story of loss, and a place for another ordinary day.', art: 'garden' }
  ];

  const tales = [
    {
      id: 'first', act: 1, number: 'I', title: 'An extra place', person: 'Nell',
      role: 'You are Nell, a retired teacher who lives alone. Ruby is your granddaughter.',
      time: 'The first Sunday · 2:10 in the afternoon', place: 'Nell’s kitchen', room: 'kitchen',
      summary: 'Finish an orange cake and make tea. You have been expecting a visit.',
      map: { x: 22, y: 31 },
      props: [
        prop('recipe', 'The orange-cake recipe', 'recipe', -2.6, -2.5, 'A familiar recipe in my handwriting. The icing is the only part left.', {
          open: { label: 'The open recipe', description: 'The icing instruction is beside the bowl.' },
          marked: { label: 'Recipe with a step marker', description: 'A clip holds my place at the icing instruction.' },
          checked: { label: 'Recipe beside the prepared icing', description: 'I checked what is already in the bowl. I can continue from here.' }
        }),
        prop('bowl', 'The icing bowl', 'bowl', -1, -2.8, 'The cake is baked and cooling. Icing sugar, orange juice and a spoon wait beside it.', {
          mixed: { label: 'The mixed icing', description: 'The icing is ready. The spoon rests across the bowl.' },
          together: { label: 'Ingredients gathered by the bowl', description: 'Everything for the icing is in one place.' },
          used: { label: 'The iced orange cake', description: 'Icing lies across the cake. The spoon is set down.' },
          saved: { label: 'Icing saved for later', description: 'The icing is set aside. A plain slice is ready for tea.' }
        }),
        prop('phone', 'The telephone', 'phone', 2.7, -1.8, 'The screen holds a message from my adult child.', {
          answered: { label: 'A reply sent', description: 'I have said what I would like. There is no reply yet.' },
          read: { label: 'The postponed visit', description: 'They cannot come this afternoon. I have read the message.' }
        }),
        prop('radio', 'The kitchen radio', 'radio', 2.7, 0.3, 'A presenter is talking. I turned it on for a voice in the room.', {
          off: { label: 'The quiet radio', description: 'The radio is off. Rain is tapping the window.' },
          low: { label: 'The radio, turned down', description: 'A low voice remains without filling the kitchen.' }
        }),
        prop('mug', 'Two cups', 'mug', -2.8, 0.2, 'My blue mug and Ruby’s smaller cup. I put them out this morning.', {
          one: { label: 'My blue mug', description: 'One cup is ready for tea. Ruby’s cup is back in its place.' },
          two: { label: 'The two cups', description: 'I have left Ruby’s cup beside mine because I want to.' }
        }),
        prop('letter', 'Ruby’s Sunday book', 'letter', 0.7, -2.7, 'A thin notebook. Ruby asked for the cake recipe, including “the secret bits”.', {
          recipe: { label: 'A recipe page for Ruby', description: 'Beside the recipe I wrote: “Lick the spoon. That is the secret bit.”' },
          story: { label: 'A small story for Ruby', description: 'I wrote about the orange she once rolled underneath the fridge.' }
        }),
        prop('chair', 'The chair by the window', 'chair', 2.5, 2, 'From here I can see the gate. I would rather not spend the afternoon watching it.', {
          tea: { label: 'A place for my tea', description: 'The mug and a slice of cake are within reach.' },
          book: { label: 'A place for my book', description: 'The mug is beside my novel. I have marked the page.' }
        }),
        prop('window', 'The garden window', 'window', 0, -3.4, 'A blackbird is pulling at something in the lawn. It is having a busy afternoon.')
      ],
      opening: [
        frame('An extra place', 'You are Nell. The cake is cooling. Ruby’s cup is already on the table.', 'kitchen'),
        frame('The hours before a visit', 'I checked the clock at eleven. Then twelve. I have done plenty of things today. Waiting has somehow been one of them.', 'book'),
        frame('My kitchen. My afternoon.', 'Finish the icing, make tea, and leave Ruby something for the Sunday book. Take the room at your own pace.', 'kitchen')
      ],
      steps: [
        { id: 'recipe', goal: 'Find your place in the recipe.', thought: 'I know this cake. Today I want the page beside me anyway.', target: 'recipe', actions: [
          action('Lay the recipe beside the bowl', { recipe: 'open' }, 'The writing is mine: loops, arrows, an orange stain. I can almost hear myself explaining it to Ruby.'),
          action('Clip the icing instruction', { recipe: 'marked' }, 'The clip makes a place to come back to. Knowing a recipe and using a reminder can both be true.')
        ] },
        { id: 'bowl', goal: 'Prepare the icing.', thought: 'The orange smells sharper when I cut it. That part of the afternoon is exactly as it should be.', target: 'bowl', actions: [
          action('Mix the icing', { bowl: 'mixed', held: 'spoon' }, 'The icing falls from the spoon in a slow ribbon. There is a little on my sleeve. There always is.'),
          action('Gather everything before mixing', { bowl: 'together', held: 'spoon' }, 'Sugar, juice, spoon. I put them together so I will not have to keep turning away.')
        ] },
        { id: 'message', goal: 'Read the message on the phone.', thought: 'The screen lit up while I was looking at the bowl.', target: 'phone',
          cinematic: frame('A change of plan', 'The phone goes dark. The extra cup is still on the table. Nell turns back towards the cake.', 'kitchen'), actions: [
            action('Read it and reply honestly', { phone: 'answered', visit: 'postponed' }, '“Sorry, Mum. We can’t make it today.” I write: “I understand. I was looking forward to seeing you. Can we choose another day?”'),
            action('Read it, then put the phone down', { phone: 'read', visit: 'postponed' }, '“Sorry, Mum. We can’t make it today.” I do not need to reply this second. The message can wait beside the cake.')
          ] },
        { id: 'return', goal: 'Return to the recipe.', thought: 'I came back holding the spoon. For a moment I cannot tell which part I had reached.', target: 'recipe', actions: [
          action('Use the recipe and bowl to find your place', { recipe: 'checked', held: '' }, 'I look at what is there, rather than asking myself to remember harder. The next step becomes clear.'),
          action('Mark the next step before continuing', { recipe: 'marked', held: '' }, 'I give the next step a place on the page. The interruption has cost me effort, not the whole afternoon.')
        ] },
        { id: 'radio', goal: 'Choose how the kitchen should sound.', thought: 'The radio is company. It is also one more thing asking for my attention.', target: 'radio', actions: [
          action('Turn the radio down', { radio: 'low' }, 'A quieter voice stays with me. I can hear my own thought finish.'),
          action('Switch the radio off for now', { radio: 'off' }, 'The quiet is noticeable. So is the relief. I can choose a little of both.')
        ] },
        { id: 'icing', goal: 'Choose how to finish the cake for today.', thought: 'The cake does not need a visitor to be worth finishing.', target: 'bowl', actions: [
          action('Mix and spoon the icing over the cake', { bowl: 'used', cake: 'iced', held: '' }, 'I finish the icing and let it run over the edge. It is untidy in exactly the right way.'),
          action('Save the icing and take a plain slice', { bowl: 'saved', cake: 'plain', held: '' }, 'I put the icing aside for later. The cake is already good. I am allowed to stop here.')
        ] },
        { id: 'cups', goal: 'Set a place for your tea.', thought: 'I put out two cups before breakfast. I had not noticed how much hope fitted in that small action.', target: 'mug', actions: [
          action('Put Ruby’s cup away and fill your own', { mug: 'one' }, 'I put it back carefully. Then I take a proper slice, not the thin end I usually save for myself.'),
          action('Leave both cups and make your tea', { mug: 'two' }, 'I leave the little cup where it is. Not because someone is about to arrive. Because today I want it there.')
        ] },
        { id: 'page', goal: 'Leave a page for Ruby.', thought: 'She asked for the recipe. I think she wanted something that was mine.', target: 'letter', actions: [
          action('Write the recipe and its “secret”', { letter: 'recipe' }, '“Lick the spoon. That is the secret bit.” She will tell me this is not a proper instruction. I hope she does.'),
          action('Write about the orange under the fridge', { letter: 'story' }, 'I leave her the story as well as the recipe. Neither of us found that orange until Tuesday.')
        ] },
        { id: 'afternoon', goal: 'Take your afternoon to the window chair.', thought: 'The gate is still closed. The tea is still hot.', target: 'chair', actions: [
          action('Sit with tea and watch the garden', { chair: 'tea' }, 'The blackbird is back. I have not stopped wishing they were here. I can still notice this.'),
          action('Bring your novel and read a page', { chair: 'book' }, 'I turn the chair a little away from the gate. My afternoon is allowed to contain something besides waiting.')
        ] }
      ],
      ending: { title: 'The afternoon was still yours.', text: 'Nobody arrives before the tea is finished. The page for Ruby is there when Nell closes the notebook.', reflection: 'An interruption, a postponed visit, and a familiar skill existed together. This was one fictional afternoon, not a complete account of dementia.' }
    },
    {
      id: 'memory', act: 1, number: 'II', title: 'The afternoon between calls', person: 'Nell',
      role: 'You are Nell, six months later. You have a dementia diagnosis and still have a say in your own afternoon.',
      time: 'Six months later · a Thursday afternoon', place: 'Nell’s sitting room', room: 'sitting',
      summary: 'Put a few pages together for Ruby. Decide what help would actually be useful.',
      map: { x: 36, y: 54 },
      props: [
        prop('notice', 'The week’s note', 'notice', -2.8, -2.3, 'Thursday. A phone call on Friday. A visit pencilled in for Sunday.', {
          marked: { label: 'Thursday, marked clearly', description: 'Today has a clear mark. Friday’s call is on the next line.' },
          nearby: { label: 'The week’s note by my chair', description: 'The note is where I can refer to it without searching.' }
        }),
        prop('radio', 'The sitting-room radio', 'radio', 2.8, -2.5, 'A discussion programme, with several speakers taking turns badly.', {
          off: { label: 'The radio is off', description: 'There is one less thread to follow.' },
          music: { label: 'A familiar music programme', description: 'I chose something that asks less of my attention.' }
        }),
        prop('recipe', 'The loose recipe pages', 'recipe', -1.1, -1.7, 'Three pages. A shopping list has slipped between them.', {
          one: { label: 'One recipe page in view', description: 'The others are set aside. This page is enough for now.' },
          ordered: { label: 'Pages laid out in order', description: 'The pages run from left to right. The shopping list is separate.' }
        }),
        prop('letter', 'The envelope for Ruby', 'letter', 2.5, 0.2, 'A large envelope. It has been moved from its usual tray.', {
          tray: { label: 'Envelope returned to the tray', description: 'The envelope is back beside the pen.' },
          labelled: { label: 'A clear place for the envelope', description: 'I made a large note: “Ruby’s pages go here.”' }
        }),
        prop('phone', 'The telephone', 'phone', -2.6, 0.6, 'I can ask for something specific. The call may go to voicemail.', {
          visit: { label: 'A message about Sunday', description: 'I asked for some time together before the jobs begin.' },
          page: { label: 'A message about the pages', description: 'I asked for one page at a time, with me choosing what stays.' }
        }),
        prop('photo', 'A photograph at the seaside', 'photo', 0.8, -2.9, 'My coat is inside out. Everybody in the photograph seems pleased about it.', {
          chosen: { label: 'The photograph I chose', description: 'I have put the seaside photograph with the pages.' },
          left: { label: 'The photograph, still on the shelf', description: 'This afternoon I chose to leave it where it was.' }
        }),
        prop('table', 'The small writing table', 'table', 0, 0, 'A pen, a clear patch and enough space for one thing at a time.', {
          ready: { label: 'One page ready for Ruby', description: 'A page and the envelope are together on the table.' },
          paused: { label: 'A marked place to resume', description: 'A note says where to begin next time. Nothing needs to be finished now.' }
        }),
        prop('chair', 'My usual chair', 'chair', 2.7, 2.1, 'The cushion has the shape of many afternoons.', {
          rest: { label: 'A place to rest', description: 'The papers are set aside. I am not on a clock.' },
          music: { label: 'A place for music', description: 'I have chosen something to listen to for myself.' }
        })
      ],
      opening: [
        frame('The afternoon between calls', 'You are Nell, six months later. A dementia diagnosis has given some changes a name. It has not made every day the same.', 'book'),
        frame('A visit in the diary', 'People do come. They bring shopping, check things, mean well. Sometimes the visit is over before I have found what I wanted to say.', 'kitchen'),
        frame('Something I want to give', 'Choose a few pages for Ruby’s book. You decide the pace, the help, and when enough is enough.', 'book')
      ],
      steps: [
        { id: 'today', goal: 'Check the week’s note.', thought: 'The days can feel alike in this room. I would like today to have an edge I can find.', target: 'notice', actions: [
          action('Mark today clearly', { notice: 'marked' }, 'Thursday. Friday’s call is tomorrow. I do not have to keep that answer in my head.'),
          action('Put the note within reach', { notice: 'nearby' }, 'I place it beside my chair. A useful note is one I can find when I need it.')
        ] },
        { id: 'space', goal: 'Make room for one thought.', thought: 'The radio panel is arguing. My own sentence keeps getting crowded out.', target: 'radio', actions: [
          action('Switch the discussion off', { radio: 'off' }, 'I let the room settle. Silence is not always lonely; sometimes it is space.'),
          action('Choose a familiar music programme', { radio: 'music' }, 'I keep some company in the room without trying to follow everybody’s opinion.')
        ] },
        { id: 'pages', goal: 'Choose how to work with the pages.', thought: 'I started by trying to do all of it. I can make the task smaller without making myself smaller.', target: 'recipe', actions: [
          action('Keep just one page in front of you', { recipe: 'one' }, 'The orange cake. One page, one decision. The rest can stay beside it.'),
          action('Lay the pages out from left to right', { recipe: 'ordered' }, 'I give the pages an order I can see. The shopping list belongs somewhere else.')
        ] },
        { id: 'envelope', goal: 'Give Ruby’s envelope a clear place.', thought: 'The tray was empty. For a moment it felt as though I had lost the whole plan.', target: 'letter', actions: [
          action('Return the envelope to its usual tray', { letter: 'tray' }, 'Here it is, on the other table. I put it back where I would look first.'),
          action('Label a new place for it', { letter: 'labelled' }, '“Ruby’s pages go here.” I choose the place and the words. A label can hold part of the plan for me.')
        ] },
        { id: 'ask', goal: 'Say what you would like from the next visit.', thought: '“Let us know if you need anything” is a large question. I have a smaller answer.', target: 'phone',
          cinematic: frame('After the tone', 'The call goes to voicemail. Nell has time to choose her words. There is no reply to earn.', 'book'), actions: [
            action('Ask for time together before the jobs', { phone: 'visit' }, '“When you come on Sunday, can we have tea before you sort things? There is something I want to tell you.”'),
            action('Ask to work on one page together', { phone: 'page' }, '“Could we do one page together? Let me choose what goes in. I might need time to find the words.”')
          ] },
        { id: 'photo', goal: 'Decide whether the photograph belongs here.', thought: 'No one is going to ask me to name everybody in it. It is my photograph to enjoy.', target: 'photo', actions: [
          action('Choose it for the book', { photo: 'chosen' }, 'My coat is inside out. I write that underneath. It is the bit I want Ruby to notice.'),
          action('Leave it on the shelf today', { photo: 'left' }, 'The recipe is enough. A photograph does not have to become an exercise.')
        ] },
        { id: 'finish', goal: 'Choose a stopping place.', thought: 'I am tired. The page has not become less mine because it took longer.', target: 'table', actions: [
          action('Put one finished page in the envelope', { table: 'ready', held: '' }, 'One page is ready. I leave the rest for another afternoon.'),
          action('Mark where to return and stop here', { table: 'paused', held: '' }, 'I leave myself a sentence: “Start with the orange cake.” Stopping can be part of keeping the thread.')
        ] },
        { id: 'rest', goal: 'Choose what happens after the task.', thought: 'Nobody has told me to ask permission to rest. I catch myself waiting for it anyway.', target: 'chair', actions: [
          action('Rest in the chair', { chair: 'rest' }, 'I sit. The papers can be unfinished. So can the afternoon.'),
          action('Choose some music for yourself', { chair: 'music' }, 'I put on something I like. Not a memory test. Just a song.')
        ] }
      ],
      ending: { title: 'More than the jobs that need doing.', text: 'The message waits on someone else’s phone. Nell’s choices remain here: a page, a place to return, an afternoon she had a say in.', reflection: 'Useful support may take effort out of a task without taking its ownership away. Nell’s timeline is fictional, not a model of how dementia progresses.' }
    },
    {
      id: 'hearing', act: 2, number: 'III', title: 'Across the table', person: 'Sam',
      role: 'You are Sam, an older neighbour with hearing loss. You draw because you enjoy looking closely.',
      time: 'The following week · Saturday, just after two', place: 'The neighbourhood café', room: 'cafe',
      summary: 'You came for the small sketching group. Find out what changed and make the visit your own.',
      map: { x: 64, y: 32 },
      props: [
        prop('notice', 'The café notice', 'notice', -2.8, -2.8, 'The printed notice says two. A small handwritten amendment says the group met at one.', {
          checked: { label: 'The changed meeting time', description: 'Today’s group met an hour earlier. I have the full information now.' },
          photographed: { label: 'The notice recorded', description: 'I kept the changed time as a written detail, not something to reconstruct later.' }
        }),
        prop('table', 'The group’s usual table', 'table', 0, -1.6, 'Two empty cups and a ring of water where a sketchbook rested.', {
          cleared: { label: 'A place at the table', description: 'There is space for my sketchbook now.' },
          mine: { label: 'My sketchbook on the table', description: 'I have put my things down. I can decide what to do next.' }
        }),
        prop('menu', 'The counter menu', 'menu', 2.7, -2.7, 'The host speaks while facing the coffee machine. Full caption: “Tea or coffee? The group finished ten minutes ago.”', {
          written: { label: 'The written menu and update', description: 'Tea or coffee. The group finished ten minutes ago. Both details are written down.' },
          repeated: { label: 'The repeated menu and update', description: 'The host faced me and repeated the whole sentence.' }
        }),
        prop('phone', 'My phone', 'phone', -2.7, 0, 'The group chat has a picture of a drawing, but no written time change.', {
          requested: { label: 'A request sent to the group', description: 'I asked for changed times to be written in the same chat as the invitation.' },
          question: { label: 'A question sent to the group', description: 'I asked where future changes will be written so I know where to check.' }
        }),
        prop('chair', 'The window seat', 'chair', 2.6, 1.7, 'The counter is farther away. From here, a person across the table would be facing me.', {
          window: { label: 'My seat by the window', description: 'I have chosen a quieter place with a clear view across the table.' },
          turned: { label: 'A chair turned towards the conversation', description: 'I have arranged the chair so faces will be visible.' }
        }),
        prop('letter', 'A blank invitation card', 'letter', 0.5, -2.9, 'A card left for the next sketching afternoon.', {
          complete: { label: 'The complete invitation', description: 'Saturday after next, two o’clock, at the café. Changes go in the group chat.' },
          checked: { label: 'The invitation checked with the host', description: 'The place, day and time are written. The host confirmed the plan.' }
        }),
        prop('photo', 'My sketchbook', 'photo', -1.9, 1.8, 'A blank page and a pencil worn flat on one side.', {
          plant: { label: 'A drawing of the crooked plant', description: 'The plant leans towards the window. I have exaggerated its determination.' },
          joke: { label: 'A drawing with a terrible caption', description: 'A teacup says: “I came for the draw, stayed for the brew.” It is not a good joke.' }
        }),
        prop('mug', 'My cup', 'mug', 1.4, 0.4, 'Tea I ordered for myself. I do not need to hurry away.', {
          stay: { label: 'Tea beside the drawing', description: 'I am staying for a little while.' },
          leave: { label: 'The cup, ready to return', description: 'I have decided to take my drawing home.' }
        })
      ],
      opening: [
        frame('Across the table', 'You are Sam. You have brought a pencil, a sketchbook, and a joke you have been saving all week.', 'cafe'),
        frame('The wrong kind of quiet', 'The usual table is empty. Two cups are still there. The plan changed in a conversation I did not catch.', 'cafe'),
        frame('I came to take part', 'Find the complete information, choose where to sit, and make something of this visit. Player captions remain complete throughout.', 'book')
      ],
      steps: [
        { id: 'time', goal: 'Read the complete meeting notice.', thought: 'The large print says two. There is something smaller beneath it.', target: 'notice', actions: [
          action('Read the changed time', { notice: 'checked' }, 'One o’clock today. I am not late for the plan I had. I was missing the new one.'),
          action('Keep a written record of the change', { notice: 'photographed' }, 'The change is clear now. That does not give me the hour back.')
        ] },
        { id: 'table', goal: 'Make a place for your sketchbook.', thought: 'I could leave before anybody notices I arrived. I have done that before.', target: 'table', actions: [
          action('Set down your sketchbook', { table: 'mine', held: '' }, 'I put it on the table. Being disappointed does not mean I have to disappear.'),
          action('Ask for a clear place at the table', { table: 'cleared', held: '' }, 'The host moves the cups. There is a place for what I brought, even if today’s meeting is over.')
        ] },
        { id: 'menu', goal: 'Get the whole sentence from the host.', thought: 'I caught “tea” and “finished”. I do not want to nod my way into another guess.', caption: 'Host, facing the coffee machine: “Tea or coffee? The group finished ten minutes ago.”', target: 'menu', actions: [
          action('Ask for the menu and update in writing', { menu: 'written' }, 'The host writes: “Tea or coffee? The group finished ten minutes ago.” I choose tea. I have both parts now.'),
          action('Ask the host to face you and repeat', { menu: 'repeated' }, 'The host turns, pauses, and says the whole sentence again. I choose tea. This time I know what I am answering.')
        ] },
        { id: 'message', goal: 'Ask how changed plans will reach you.', thought: 'I do not want special permission to join in. I want the invitation everybody else has.', target: 'phone', actions: [
          action('Ask for time changes in the group chat', { phone: 'requested' }, '“Please write time changes here as well. I missed today’s change and came at two.” I send it without adding an apology.'),
          action('Ask the group to agree one written place for changes', { phone: 'question' }, '“Where will changes be written next time?” A specific question feels more useful than pretending today did not matter.')
        ] },
        { id: 'seat', goal: 'Choose the place you would like to sit.', thought: 'I can hear a lot in here. Making out one voice is the difficult part.', target: 'chair', actions: [
          action('Take the quieter window seat', { chair: 'window' }, 'The machine is farther away. If someone joins me, I will be able to see their face.'),
          action('Turn a chair towards the table', { chair: 'turned' }, 'I change the angle rather than accepting it as given. The seat can work with me.')
        ] },
        { id: 'invitation', goal: 'Make the next invitation complete.', thought: '“Same time next week” sounds simple until the times have stopped being the same.', target: 'letter', actions: [
          action('Write the day, time, place and where changes go', { letter: 'complete' }, 'Saturday after next. Two o’clock. This café. Changes in the group chat. Ordinary information, in a form I can use.'),
          action('Check and write the plan with the host', { letter: 'checked' }, 'The host confirms each detail. I leave with a plan, not an impression of one.')
        ] },
        { id: 'drawing', goal: 'Use the page you brought.', thought: 'I came with something to contribute. It is still in my bag.', target: 'photo',
          cinematic: frame('The joke, still waiting', 'The café keeps going around Sam. On the table, a blank page is becoming a drawing.', 'cafe'), actions: [
            action('Draw the plant leaning towards the light', { photo: 'plant' }, 'I make the plant look wonderfully stubborn. The host smiles when they pass. It is a small exchange. I wanted the whole afternoon, but this is here.'),
            action('Draw a teacup and add the bad joke', { photo: 'joke' }, '“I came for the draw, stayed for the brew.” It deserves a groan. I keep it for the next person who sits down.')
          ] },
        { id: 'choose', goal: 'Decide how to finish your visit.', thought: 'There is no prize for staying, and no failure in leaving.', target: 'mug', actions: [
          action('Stay with your tea and drawing', { mug: 'stay' }, 'I choose another few minutes for myself. I do not have to make today sound better than it was.'),
          action('Take the drawing home when you are ready', { mug: 'leave' }, 'I close the book with the drawing inside. Next time I would like to spend less effort getting into the conversation.')
        ] }
      ],
      ending: { title: 'The whole invitation.', text: 'Sam came to share an afternoon. He leaves with a drawing and a clearer request. Whether the group follows through remains their responsibility.', reflection: 'Hearing access is not just volume. Timing, faces, written details and whether a person is included in changing plans can all matter. Sam’s preferences are his own.' }
    },
    {
      id: 'sight', act: 2, number: 'IV', title: 'Where I left it', person: 'Imani',
      role: 'You are Imani, an older blind gardener. This is your familiar greenhouse and your planting plan.',
      time: 'The same week · a dry morning', place: 'Imani’s greenhouse', room: 'greenhouse',
      summary: 'Plant a tray of herbs. Someone has tidied the workspace without asking where things belong.',
      map: { x: 78, y: 61 },
      props: [
        prop('door', 'The greenhouse doorway', 'door', 0, 2.9, 'The doorway, the brick path and the left-hand bench are familiar landmarks.', {
          oriented: { label: 'The familiar route', description: 'Doorway, brick path, bench on the left. I know where I am starting.' },
          described: { label: 'The route, described clearly', description: 'The bench is on my left, three steps along the brick path. The planting tray is at its near end.' }
        }),
        prop('plant', 'Pots on the path', 'plant', 0.5, -0.3, 'A cluster of pots now occupies part of the usual route.', {
          shelf: { label: 'The pots on their shelf', description: 'The familiar brick route is clear again.', x:-3.2, z:-.6 },
          side: { label: 'Pots in an agreed side space', description: 'The pots are outside the walking route, in a place I have chosen.', x:3.2, z:1.1 }
        }),
        prop('tools', 'The tool tray', 'tools', 2.6, -1.9, 'The trowel has been moved to the far bench. Its old place was empty.', {
          returned: { label: 'The trowel in its usual place', description: 'It is beside the near end of the left-hand bench again.', x:-2.6, z:-.4 },
          marked: { label: 'A marked place for the trowel', description: 'A tactile marker identifies the tool’s chosen place.' }
        }),
        prop('recipe', 'The seed packets', 'recipe', -2.7, -1.8, 'Several paper packets. Their printed labels alone do not tell me which is which.', {
          tactile: { label: 'Seed packets with tactile markers', description: 'My recorded marker key identifies basil and chives.' },
          read: { label: 'Seed names read aloud and recorded', description: 'I have the names in a form I can return to without asking again.' }
        }),
        prop('bowl', 'The empty planting tray', 'bowl', -1.4, -2.8, 'Soil is ready in the tray. The choice of what grows here is mine.', {
          basil: { label: 'A tray planted with basil', description: 'Basil is planted and its marker is in place.' },
          chives: { label: 'A tray planted with chives', description: 'Chives are planted and their marker is in place.' }
        }),
        prop('phone', 'My phone on the bench', 'phone', 2.8, 0.4, 'I can leave a message for the person who rearranged the tools.', {
          ask: { label: 'A clear request about the workspace', description: 'I asked that familiar tools be left in place unless we agree a change.' },
          together: { label: 'An invitation to arrange it together', description: 'I offered a time to discuss changes with me, not on my behalf.' }
        }),
        prop('letter', 'A label for the tray', 'letter', -2.7, 0.5, 'A label can carry a plant name, a date and an invitation.', {
          share: { label: 'An invitation to choose a seedling', description: '“Ask me what is growing. I have opinions.” The label includes an accessible plant marker.' },
          keep: { label: 'My planting record', description: 'The plant marker and date are recorded for my own use.' }
        }),
        prop('chair', 'The greenhouse stool', 'chair', 2.4, 2.1, 'A place to sit while I check the tray or listen to the garden.', {
          sit: { label: 'A place beside the new tray', description: 'The work is within reach and the route is clear.' },
          door: { label: 'A pause by the open doorway', description: 'The door is open to the garden. I can choose to stay awhile.' }
        })
      ],
      opening: [
        frame('Where I left it', 'You are Imani. You know the greenhouse by its route, its surfaces, its tools, and the work you have done here.', 'greenhouse'),
        frame('Someone meant to help', 'The bench has been tidied. The trowel is not where I left it. My usual route has acquired somebody else’s idea of order.', 'greenhouse'),
        frame('My hands know this work', 'Plant a tray of herbs and decide how this place should be arranged. Descriptions remain complete; the game does not hide the world from you.', 'garden')
      ],
      steps: [
        { id: 'route', goal: 'Orient yourself at the doorway.', thought: 'The brick path is underfoot. The bench is on the left. I begin with what is familiar.', target: 'door', actions: [
          action('Use the doorway, path and bench as landmarks', { door: 'oriented' }, 'Doorway. Brick path. Bench on my left. I can build the route from places I know.'),
          action('Read the precise route description', { door: 'described' }, 'Three steps along the path; the tray is at the near end of the left bench. Directions have somewhere to begin.')
        ] },
        { id: 'pots', goal: 'Restore a clear walking route.', thought: 'The pots are ordinary pots. It is the unexpected place that makes extra work.', target: 'plant', actions: [
          action('Return the pots to their usual shelf', { plant: 'shelf' }, 'The route is predictable again. A change that looked small from elsewhere was in the middle of my morning.'),
          action('Choose a clear side space for the pots', { plant: 'side' }, 'I choose the new place. The route stays clear and I know what has changed.')
        ] },
        { id: 'tool', goal: 'Give the trowel a place you can find.', thought: 'I wanted to spend the morning planting. First I have to recover somebody else’s improvements.', target: 'tools', actions: [
          action('Return the trowel to its usual place', { tools: 'returned', held: 'trowel' }, 'It fits my hand exactly as before. Finding it took the effort, not using it.'),
          action('Choose and mark a consistent place', { tools: 'marked', held: 'trowel' }, 'I add a marker to the spot I chose. A system is useful when I can rely on it.')
        ] },
        { id: 'seeds', goal: 'Identify the seeds in a usable form.', thought: 'These packets have names. I want access to the names, not somebody choosing the plants for me.', target: 'recipe', actions: [
          action('Use your tactile marker key', { recipe: 'tactile' }, 'My key identifies basil and chives. I have enough information to choose.'),
          action('Use the complete read-aloud description', { recipe: 'read' }, '“Basil. Chives.” The same information is recorded with the packets so I can return to it. The choice stays mine.')
        ] },
        { id: 'planting', goal: 'Choose what to plant in the tray.', thought: 'At last, the part I came for.', target: 'bowl', actions: [
          action('Plant basil', { bowl: 'basil', held: '', planted: true }, 'Basil. Generous with the leaves, unreasonable in cold weather. We have that in common.'),
          action('Plant chives', { bowl: 'chives', held: '', planted: true }, 'Chives. Sensible, useful, and completely unwilling to stay inside their allotted patch. I approve.')
        ] },
        { id: 'message', goal: 'Say how you want changes to be made.', thought: 'I can appreciate the intention and still ask for something different.', target: 'phone', actions: [
          action('Ask that tools stay where you put them', { phone: 'ask' }, '“Thank you for thinking of me. Please leave the tools in their places unless we agree a change. I use that arrangement.”'),
          action('Offer to arrange the space together another day', { phone: 'together' }, '“If you have ideas, ask me first. We can look at the arrangement together. Please do not move things before then.”')
        ] },
        { id: 'label', goal: 'Decide what this tray is for.', thought: 'Not everything I grow has to become a gift. But I enjoy an argument about herbs.', target: 'letter', actions: [
          action('Leave an invitation to choose a seedling', { letter: 'share' }, '“Ask me what is growing. I have opinions.” I leave space for a visit without promising myself somebody will come today.'),
          action('Keep this tray for your own cooking', { letter: 'keep' }, 'I mark it for myself. The pleasure of growing it does not need an audience.')
        ] },
        { id: 'pause', goal: 'Take a moment with the place you know.', thought: 'The greenhouse is quiet. This is a quiet I often choose.', target: 'chair', actions: [
          action('Sit beside the planted tray', { chair: 'sit' }, 'The tray is within reach. The morning contains work I meant to do, not only obstacles I had to undo.'),
          action('Pause by the open doorway', { chair: 'door' }, 'Air comes through the doorway. The garden has its own conversation. I can stay for a while.')
        ] }
      ],
      ending: { title: 'A familiar place, on your terms.', text: 'The plants will take their own time. Imani has made the arrangement clear and left a request that somebody else needs to respect.', reflection: 'A useful environment can preserve independence. This scene describes Imani’s particular methods and preferences; it does not reproduce blindness or speak for every blind person.' }
    },
    {
      id: 'grief', act: 3, number: 'V', title: 'The cup in the cupboard', person: 'Nell’s adult child',
      role: 'You are Nell’s adult child, returning after her death. Ruby is your daughter.',
      time: 'An optional later return · no deadline', place: 'Nell’s kitchen', room: 'kitchen',
      summary: 'Return to familiar objects after a loss. You can leave this tale at any point.',
      warning: 'This optional tale takes place after Nell’s death. It includes her empty home, remembered objects and grief. You can skip it, leave at any point, or go straight to support. Her death has no stated cause.',
      map: { x: 24, y: 76 },
      props: [
        prop('door', 'The kitchen doorway', 'door', 0, 2.9, 'The familiar handle. There is no required reason to come inside.', { open: { label: 'The open doorway', description: 'The way out remains available.' }, pause: { label: 'A pause at the doorway', description: 'You can decide how much of today to spend here.' } }),
        prop('mug', 'Nell’s blue mug', 'mug', -2.8, 0.2, 'The blue mug is in its cupboard.', { out: { label: 'The blue mug on the table', description: 'You chose to put it out today.' }, away: { label: 'The blue mug in the cupboard', description: 'You chose to leave it where it was today.' } }),
        prop('recipe', 'The orange-cake recipe', 'recipe', -2.6, -2.5, 'Nell’s handwriting. A clip. An orange stain.', { read: { label: 'The recipe, read slowly', description: 'There is no task to finish with it.' }, kept: { label: 'The recipe kept safely', description: 'You chose not to read it today.' } }),
        prop('letter', 'The Sunday book', 'letter', 0.7, -2.7, 'A page for Ruby says: “Lick the spoon. That is the secret bit.”', { open: { label: 'The book, open at Nell’s page', description: 'Her joke is on the page. You do not have to know what to feel.' }, closed: { label: 'The closed Sunday book', description: 'It can wait for another day.' } }),
        prop('phone', 'Your phone', 'phone', 2.7, -1.8, 'You may ask for company or keep the afternoon private.', { company: { label: 'A specific request for company', description: 'You asked whether someone can stay on the phone for a few minutes.' }, quiet: { label: 'The phone put aside', description: 'You chose quiet for now. You can change your mind.' } }),
        prop('radio', 'The kitchen radio', 'radio', 2.7, 0.3, 'The same ordinary radio.', { low: { label: 'The radio, quietly on', description: 'A present-day voice is in the room.' }, off: { label: 'The quiet radio', description: 'You left the room quiet.' } }),
        prop('chair', 'The window chair', 'chair', 2.5, 2, 'A chair where an ordinary afternoon once happened.', { sit: { label: 'A place to sit', description: 'There is nothing you need to accomplish here.' }, stand: { label: 'The chair left as it is', description: 'You chose to stay standing. That is allowed too.' } }),
        prop('window', 'The garden window', 'window', 0, -3.4, 'The garden is doing ordinary things.', { noticed: { label: 'The garden, noticed for a moment', description: 'You let one ordinary detail be present.' }, left: { label: 'The window as you found it', description: 'You do not need a meaningful final image.' } })
      ],
      opening: [
        frame('The cup in the cupboard', 'You are Nell’s adult child. This is a later visit, after her death. You chose to enter this optional tale.', 'book'),
        frame('Nothing asks to be finished', 'You used to arrive with a list of small jobs. Today you have come without one.', 'kitchen'),
        frame('For as long as you choose', 'Explore, sit, leave an object alone, or leave the room. Nothing here measures how much you loved her.', 'book')
      ],
      steps: [
        { id: 'doorway', goal: 'Decide how to enter this visit.', thought: 'Your hand finds the handle before you think about it.', target: 'door', actions: [
          action('Leave the door open', { door: 'open' }, 'The route out stays visible. You can leave whenever you want.'),
          action('Pause at the threshold', { door: 'pause' }, 'You take the moment you need. Entering does not commit you to staying.')
        ] },
        { id: 'cup', goal: 'Choose what to do with the blue mug.', thought: 'You know which cupboard without looking.', target: 'mug', actions: [
          action('Put the mug on the table', { mug: 'out' }, 'You put it out. This is what you chose today; it need not become a rule.'),
          action('Leave the mug in the cupboard', { mug: 'away' }, 'You leave it there. A closed cupboard is not a measure of love.')
        ] },
        { id: 'recipe', goal: 'Choose whether to read the recipe.', thought: 'The orange stain is older than Ruby. You cannot remember how much older.', target: 'recipe', actions: [
          action('Read the familiar handwriting', { recipe: 'read' }, 'There are corrections in the margin. Nell kept improving this cake long after she said it was perfect.'),
          action('Keep the page without reading it today', { recipe: 'kept' }, 'You set it down carefully. There will not always be a right moment, but this does not have to be one.')
        ] },
        { id: 'book', goal: 'Choose whether to open the Sunday book.', thought: 'Some of the things Nell wanted to say are here. Many are not. No book could hold them all.', target: 'letter', actions: [
          action('Open Nell’s page', { letter: 'open' }, '“Lick the spoon.” For a moment the joke reaches you before the sadness. Another moment might arrive differently.'),
          action('Leave the book closed', { letter: 'closed' }, 'You leave it for later, or for somebody else. You do not owe this room a particular response.')
        ] },
        { id: 'company', goal: 'Choose company or quiet for now.', thought: 'You may not have the words for a whole conversation.', target: 'phone', actions: [
          action('Ask someone to stay on the phone for a few minutes', { phone: 'company' }, '“You do not need to say anything useful. Could you just stay for a few minutes?” A small request is enough.'),
          action('Put the phone aside', { phone: 'quiet' }, 'You choose quiet. If that changes, the phone will still be here.')
        ] },
        { id: 'sound', goal: 'Choose the room’s sound.', thought: 'Even ordinary decisions can take effort today.', target: 'radio', actions: [
          action('Put the radio on quietly', { radio: 'low' }, 'A voice talks about the weather. It does not know what this room means to you.'),
          action('Leave the radio off', { radio: 'off' }, 'You leave the sound as it is. Nothing needs to fill every silence.')
        ] },
        { id: 'chair', goal: 'Choose whether to sit.', thought: 'There is no task waiting in the chair.', target: 'chair', actions: [
          action('Sit for a moment', { chair: 'sit' }, 'You sit. You do not have to turn this into a lesson.'),
          action('Leave the chair as it is', { chair: 'stand' }, 'You stay standing. The room does not require a ritual.')
        ] },
        { id: 'leave', goal: 'Leave this visit when you choose.', thought: 'The garden is still a garden. You can notice it, or simply go.', target: 'window', actions: [
          action('Notice one ordinary detail before leaving', { window: 'noticed' }, 'A leaf turns against the glass. It can be just a leaf, here for this moment.'),
          action('Leave without making a final moment', { window: 'left' }, 'You leave. This visit does not finish grief, and it does not have to.')
        ] }
      ],
      ending: { title: 'You can leave without being finished.', text: 'You do not have to keep every object, complete every ritual, or feel one thing at a time. The map and support remain available.', reflection: 'This is fictional reflection, not treatment or a set of stages. Choosing to skip or stop is a complete and valid way to use this experience.' }
    },
    {
      id: 'still', act: 3, number: 'VI', title: 'A place for next week', person: 'Sam',
      role: 'You are Sam, back in the shared garden. You want to make room for an ordinary afternoon together.',
      time: 'Another ordinary afternoon', place: 'The shared garden', room: 'garden',
      summary: 'Make a specific invitation and prepare a place. Connection takes more than a hopeful promise.',
      map: { x: 57, y: 78 },
      props: [
        prop('notice', 'The garden noticeboard', 'notice', -2.8, -2.8, 'There is space for one clear invitation.', { written: { label: 'A specific garden invitation', description: 'Next Sunday at three, by the garden bench. No need to bring anything.' }, small: { label: 'An invitation to a short visit', description: 'Next Sunday, three until half past. A small, clear amount of time.' } }),
        prop('chair', 'The garden bench', 'chair', 1.9, -1.8, 'A bench in the shade. A loose chair could face it rather than the path.', { facing: { label: 'Seats facing each other', description: 'People can see faces without twisting round.' }, space: { label: 'Seats with room between them', description: 'The arrangement has a clear route and room to choose a place.' } }),
        prop('plant', 'A pot at the edge of the path', 'plant', 0.4, -0.1, 'It narrows the route to the bench. Its owner has already marked a place beside the bed.', { moved: { label: 'The pot in its agreed place', description: 'The marked space is beside the bed. The path is clear.', x:-3.2, z:-1.2 }, checked: { label: 'A clear route, checked', description: 'The pot is in its agreed place and the route stays predictable.', x:-3.2, z:-1.2 } }),
        prop('phone', 'Your phone', 'phone', -2.5, 0.4, 'A draft to the small sketching group. A notice alone may not reach everyone.', { sent: { label: 'The invitation sent directly', description: 'The full day, time, place and written-change plan are in the message.' }, asked: { label: 'A personal invitation sent', description: 'The invitation includes “Would this work for you?” and leaves room for no.' } }),
        prop('letter', 'A card beside the notebook', 'letter', -1.5, -2.6, 'There is room to ask one useful question before deciding everything.', { preference: { label: 'A question about what works', description: '“What would make it easier for you to join us?”' }, company: { label: 'An invitation without a job', description: '“You can just come. You do not have to bring or fix anything.”' } }),
        prop('mug', 'The flask and cups', 'mug', 2.7, 0.3, 'A flask for a future afternoon. Today there is one cup for you.', { ready: { label: 'A modest plan for tea', description: 'The flask is ready for another day. Today’s cup is yours.' }, simple: { label: 'A simple plan', description: 'There will be tea if people want it, and no obligation to stay.' } }),
        prop('photo', 'The sketchbook', 'photo', -2, 2, 'The crooked plant, the teacup joke, and a blank page.', { shared: { label: 'A page ready to share', description: 'You have chosen the drawing you want to bring.' }, blank: { label: 'A page for whatever happens', description: 'You left some room for another person’s contribution.' } }),
        prop('table', 'The garden table', 'table', 0.6, 1.6, 'A place to set down a cup and stay for a little while.', { stay: { label: 'Your cup on the table', description: 'You have chosen a few minutes in the garden today.' }, leave: { label: 'The table ready for another day', description: 'You can head home without waiting for a reply.' } })
      ],
      opening: [
        frame('A place for next week', 'You are Sam. There is no crowd in the garden today. There is room to make a plan.', 'garden'),
        frame('Not “sometime”', '“We must get together” can travel for months without arriving anywhere. This invitation will have a day, a place, and a way to say what works.', 'book'),
        frame('Leave room for a real answer', 'Prepare a small gathering. Nobody has to arrive on cue, and nobody needs to be fixed before they belong.', 'garden')
      ],
      steps: [
        { id: 'invite', goal: 'Write an invitation someone can use.', thought: 'I have said “sometime” often enough. This time I will give it a shape.', target: 'notice', actions: [
          action('Invite people for next Sunday at three', { notice: 'written' }, 'Next Sunday. Three o’clock. By the garden bench. No need to bring anything. That is something a person can answer.'),
          action('Offer a short half-hour visit', { notice: 'small' }, 'Three until half past. A small invitation can be easier to accept, or to decline honestly.')
        ] },
        { id: 'chairs', goal: 'Arrange places for a conversation.', thought: 'A row of chairs is not always a way to be together.', target: 'chair', actions: [
          action('Turn seats so faces are visible', { chair: 'facing' }, 'People can see each other. I will not have to choose between watching the path and following a face.'),
          action('Leave room to choose a seat and route', { chair: 'space' }, 'I leave space rather than filling every gap. People can tell us what arrangement works for them.')
        ] },
        { id: 'path', goal: 'Keep the agreed route clear.', thought: 'Imani has marked where this pot belongs. I do not need to improve her system.', target: 'plant', actions: [
          action('Move the pot to the marked place', { plant: 'moved' }, 'Beside the bed, where we agreed. The clear path stays familiar.'),
          action('Check the marked place, then clear the route', { plant: 'checked' }, 'I follow the arrangement instead of inventing one on somebody else’s behalf.')
        ] },
        { id: 'send', goal: 'Send the complete invitation directly.', thought: 'A nice notice is no use to someone who never passes it.', target: 'phone', actions: [
          action('Send the details and where changes will be written', { phone: 'sent' }, 'The message includes the whole plan. If it changes, I will write that in the same place.'),
          action('Send the details and ask whether they work', { phone: 'asked' }, '“Would this work for you?” I mean the question. There is room for another time, another arrangement, or no.')
        ] },
        { id: 'question', goal: 'Leave room for somebody else’s preference.', thought: 'I can make an offer without deciding what another person needs.', target: 'letter', actions: [
          action('Ask what would make joining easier', { letter: 'preference' }, 'I leave a clear question. Listening to the answer will matter more than the wording.'),
          action('Make it clear that company is enough', { letter: 'company' }, '“You can just come. You do not have to bring or fix anything.” Sometimes that is the invitation I wanted myself.')
        ] },
        { id: 'tea', goal: 'Keep the plan small enough to carry out.', thought: 'I want an afternoon with people, not a performance that leaves me exhausted.', target: 'mug', actions: [
          action('Prepare a modest plan for tea', { mug: 'ready' }, 'Tea and whatever conversation turns up. I have not promised a feast.'),
          action('Leave refreshments and staying optional', { mug: 'simple' }, 'People can have a cup, stay a little, or leave. The invitation does not become a debt.')
        ] },
        { id: 'page', goal: 'Choose what you would like to bring.', thought: 'I have preferences and terrible jokes as well as access needs.', target: 'photo', actions: [
          action('Choose a drawing to share', { photo: 'shared' }, 'The crooked plant. I want to see what somebody else notices in it.'),
          action('Leave a blank page for a shared drawing', { photo: 'blank' }, 'I leave space for a line I did not plan. That is part of wanting company.')
        ] },
        { id: 'today', goal: 'Choose how to spend the rest of today.', thought: 'There is no reply yet. A real invitation has to leave room for another person’s time.', target: 'table', actions: [
          action('Stay in the garden for a little while', { table: 'stay' }, 'I put my cup down and stay because I want to. Today does not have to wait for next Sunday.'),
          action('Go home without waiting by the phone', { table: 'leave' }, 'I have made an offer I can keep. I can check for an answer later.')
        ] }
      ],
      ending: { title: 'A place, and a real invitation.', text: 'The garden is still quiet. A message is on its way. Connection is not guaranteed by one kind gesture; it is made in what people do next, and again after that.', reflection: 'If you want to carry something from this story, make an offer you can keep, ask what works, and allow an honest answer. You do not have to make a pledge to finish.' }
    }
  ];

  const support = [
    { title: 'Age UK', description: 'Information about loneliness, friendship and support in later life.', url: 'https://www.ageuk.org.uk/information-advice/health-wellbeing/loneliness/' },
    { title: 'Alzheimer’s Society', description: 'Information and support about dementia and everyday life.', url: 'https://www.alzheimers.org.uk/' },
    { title: 'RNID', description: 'Information and support for deaf people and people with hearing loss or tinnitus.', url: 'https://rnid.org.uk/' },
    { title: 'RNIB', description: 'Information and support about sight loss and living independently.', url: 'https://www.rnib.org.uk/' },
    { title: 'Cruse Bereavement Support', description: 'Information about grief and available bereavement support.', url: 'https://www.cruse.org.uk/' }
  ];

  window.SHPresenceStory = { acts, tales, support };
}());
