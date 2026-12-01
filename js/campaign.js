/* Original fiction. Situations and preferences, never simulations of a whole life. */
(function () {
  'use strict';

  const next = (text, target, effects) => ({ text, next: target, ...(effects ? { effects } : {}) });
  const end = (text, effects) => ({ text, close: true, ...(effects ? { effects } : {}) });
  const entry = (start, done, flag, requires, blocked) => ({ start, ...(done ? { done } : {}), ...(flag ? { flag } : {}), ...(requires ? { requires, blocked } : {}) });
  const n = (speaker, title, body, choices) => ({ speaker, title, body, choices });
  const leaveGrief = () => end('Leave this tale now', ['griefComplete']);

  const chapters = [
    {
      id: 'first', title: 'A place at the table', tale: 'Tale I', act: 'Act I · The familiar starts to change',
      subtitle: 'The first Sunday · Nell’s house',
      summary: 'You are Nell’s adult child. Make tea and begin a Sunday book for your daughter Ruby. When Nell loses her thread, make room for her to choose how to continue.',
      room: 'kitchen', rooms: ['kitchen', 'garden', 'sitting'],
      objectives: [
        { flag: 'cake', label: 'Finish the cake with Nell', room: 'kitchen', object: 'cake' },
        { flag: 'mugs', label: 'Set out a choice of mugs', room: 'kitchen', object: 'mugs' },
        { flag: 'flowers', label: 'Bring Imani’s flowers inside', room: 'garden', object: 'flowers' },
        { flag: 'samIncluded', label: 'Include Sam in the conversation', room: 'sitting', object: 'sam' },
        { flag: 'teaReady', label: 'Sit down for Sunday tea', room: 'sitting', object: 'table' },
        { flag: 'transferDone', label: 'Make the next invitation together', room: 'sitting', object: 'sam' }
      ],
      entries: {}, completeFlag: 'transferDone',
      bridge: 'You make another invitation to Nell’s house. Several ordinary Sundays follow. Six months after this first visit, Nell has something she wants to tell you herself.',
      cutscene: [
        { title: 'An ordinary invitation', text: 'Nell is your mum. Ruby is your daughter, and Nell’s granddaughter. This Sunday, Nell has asked you to come early.', description: 'Afternoon light falls through the kitchen window. A blue mug waits beside an open notebook.' },
        { title: 'Our Sundays', text: 'Ruby asked for Nell’s cake recipe. Nell wants to make her a book of ordinary things: what you cook, where you sit, what makes you laugh. You will make it together across several visits.', description: 'The notebook has a handwritten title, Our Sundays. Most of its pages are blank.' },
        { title: 'Stay a little', text: 'Begin in the kitchen as Nell’s adult child. You may also choose “A moment as Nell”: a small first-person task, then “Return to the Sunday book”. Walking and the room list tell the same story.', description: 'Beyond the kitchen door are the sitting room and a small, well-tended garden. There is no timer.' }
      ]
    },
    {
      id: 'memory', title: 'Sunday, differently', tale: 'Tale II', act: 'Act I · The familiar starts to change',
      subtitle: 'Six months after the first Sunday · Nell’s kitchen',
      summary: 'Nell tells you she is living with dementia. Share the familiar recipe differently, with an optional first-person moment as Nell, then return to your role as her adult child.',
      room: 'kitchen', rooms: ['kitchen', 'sitting', 'garden'],
      objectives: [
        { flag: 'memoryChoice', label: 'Ask Nell what she wants today', room: 'kitchen', object: 'nell' },
        { flag: 'memoryRecipe', label: 'Work through the recipe together', room: 'kitchen', object: 'cake' },
        { flag: 'memoryRoom', label: 'Agree a calmer kitchen', room: 'kitchen', object: 'radio' },
        { flag: 'memoryInvitation', label: 'Make an invitation Nell chooses', room: 'sitting', object: 'photo' },
        { flag: 'memoryComplete', label: 'Share the afternoon at the table', room: 'sitting', object: 'table' }
      ],
      entries: {
        nell: entry('memory_nell', 'memory_nell_again', 'memoryChoice'), cake: entry('memory_recipe', 'memory_recipe_again', 'memoryRecipe'),
        radio: entry('memory_radio', 'memory_radio_again', 'memoryRoom'), photo: entry('memory_invitation', 'memory_invitation_again', 'memoryInvitation'),
        table: entry('memory_table', 'memory_table_again', 'memoryComplete', ['memoryChoice', 'memoryRecipe', 'memoryRoom', 'memoryInvitation'], 'memory_wait'),
        mugs: entry('memory_mug'), sam: entry('memory_sam'), record: entry('memory_record'), imani: entry('memory_imani'), flowers: entry('memory_flowers'), bench: entry('memory_bench')
      },
      completeFlag: 'memoryComplete',
      bridge: 'Nell keeps her amended recipe beside the original. She has made another invitation: the neighbourhood café next Sunday. The book will have a page beyond this house.',
      contentNote: 'This tale includes Nell talking about her dementia diagnosis and changes to everyday tasks. An optional fictional first-person moment gives you her immediate goal and choices, not a clinical simulation. You can return to the adult-child role or skip the tale.',
      cutscene: [
        { title: 'Six months later', text: 'Several ordinary visits have passed. Ruby has added drawings to the book. Today Nell has something she wants to tell you herself; the first Sunday’s hesitation was not yours to diagnose.', description: 'The kitchen is familiar. The Sunday book lies open beside the same orange-cake recipe.' },
        { title: 'Not only one thing', text: 'Nell has been diagnosed with dementia. Some things have become harder, and her needs can change. She is still your mum: a teacher, gardener, friend, and a person with her own wishes.', description: 'Nell waits at the worktop. Nobody has cleared away her baking things or decided the afternoon for her.' },
        { title: 'Ask about today', text: 'Begin with Nell. In the optional “A moment as Nell”, you choose how to approach her recipe task from her point of view. “Return to the Sunday book” brings you back to being her adult child. No reply is timed.', description: 'A quiet chair, a recipe card and space on the worktop offer several ways to spend the afternoon.' }
      ]
    },
    {
      id: 'hearing', title: 'A conversation worth hearing', tale: 'Tale III', act: 'Act II · A place in the world',
      subtitle: 'One week after Nell’s later visit · The neighbourhood café',
      summary: 'The book comes to the café. Work with Sam and the host so everyone can join the plant-swap conversation, including plans that change.',
      room: 'street', rooms: ['street', 'cafe', 'sitting'],
      objectives: [
        { flag: 'hearingPreference', label: 'Ask Sam what works here', room: 'cafe', object: 'samcafe' },
        { flag: 'hearingMenu', label: 'Make the spoken menu available', room: 'cafe', object: 'menu' },
        { flag: 'hearingSpace', label: 'Agree a place for the group', room: 'cafe', object: 'host' },
        { flag: 'hearingNotice', label: 'Share a change to the plan', room: 'cafe', object: 'noticeboard' },
        { flag: 'hearingComplete', label: 'Gather at the café table', room: 'cafe', object: 'cafetable' }
      ],
      entries: {
        samcafe: entry('hearing_sam', 'hearing_sam_again', 'hearingPreference'),
        host: entry('hearing_host', 'hearing_host_again', 'hearingSpace'),
        menu: entry('hearing_menu', 'hearing_menu_again', 'hearingMenu'),
        noticeboard: entry('hearing_notice', 'hearing_notice_again', 'hearingNotice'),
        cafetable: entry('hearing_table', 'hearing_table_again', 'hearingComplete', ['hearingPreference', 'hearingMenu', 'hearingSpace', 'hearingNotice'], 'hearing_wait'),
        notice: entry('hearing_street'), planter: entry('hearing_planter'), streetbench: entry('hearing_bench'), gate: entry('hearing_gate'),
        sam: entry('hearing_sam', 'hearing_sam_again', 'hearingPreference'), table: entry('hearing_home'), photo: entry('hearing_home'), record: entry('hearing_home')
      },
      completeFlag: 'hearingComplete',
      bridge: 'The café gathering becomes a page about belonging, not perfect hearing. Imani invites you to help with the garden the following Sunday.',
      cutscene: [
        { title: 'The following Sunday', text: 'One week after Nell shared her diagnosis and made this invitation, you bring Ruby’s book to the neighbourhood café. Sam has brought a drawing. Nell and Imani are meeting you there.', description: 'A narrow street opens onto the café. Plant-swap posters fill its window.' },
        { title: 'Sam’s afternoon', text: 'This act follows different people and access needs, not further stages of Nell’s dementia. Sam has hearing loss. He is here to draw the plant-swap poster and join the conversation.', description: 'Inside, chairs face different directions. The menu’s daily additions have only been announced aloud. All story information remains readable to you.' },
        { title: 'Bring the conversation with you', text: 'Find Sam and arrange the gathering together. In the optional “A moment as Sam”, his invitation and contribution become your task. “Return to the Sunday book” brings you back to being Nell’s adult child. Sound is never required.', description: 'Sam waits at the table with a folded sketch. The host is nearby, ready to talk.' }
      ]
    },
    {
      id: 'sight', title: 'Where things belong', tale: 'Tale IV', act: 'Act II · A place in the world',
      subtitle: 'Two weeks after Nell’s later visit · The shared garden',
      summary: 'Imani is growing plants for the café swap. Learn her familiar route, work beside her, and carry what you notice into a different place.',
      room: 'garden', rooms: ['garden', 'greenhouse', 'street'],
      objectives: [
        { flag: 'sightRoute', label: 'Learn Imani’s greenhouse route', room: 'greenhouse', object: 'route' },
        { flag: 'sightPots', label: 'Agree where the pots belong', room: 'greenhouse', object: 'pots' },
        { flag: 'sightLabels', label: 'Prepare useful seed labels', room: 'greenhouse', object: 'seeds' },
        { flag: 'sightTransfer', label: 'Check the route by the street planter', room: 'street', object: 'planter' },
        { flag: 'sightComplete', label: 'Finish the garden page with Imani', room: 'greenhouse', object: 'imanigreen' }
      ],
      entries: {
        route: entry('sight_route', 'sight_route_again', 'sightRoute'), pots: entry('sight_pots', 'sight_pots_again', 'sightPots'),
        seeds: entry('sight_seeds', 'sight_seeds_again', 'sightLabels'), planter: entry('sight_street', 'sight_street_again', 'sightTransfer'),
        imanigreen: entry('sight_finish', 'sight_finish_again', 'sightComplete', ['sightRoute', 'sightPots', 'sightLabels', 'sightTransfer'], 'sight_imani'),
        imani: entry('sight_imani'), flowers: entry('sight_flowers'), bench: entry('sight_bench'),
        notice: entry('sight_notice'), streetbench: entry('sight_streetbench'), gate: entry('sight_gate')
      },
      completeFlag: 'sightComplete',
      bridge: 'The garden page belongs to Imani. Other Sundays follow: plants grow, invitations change and the book stays open. The next tale is separately optional and concerns loss.',
      cutscene: [
        { title: 'A week after the café', text: 'Two weeks after Nell’s later kitchen visit, Imani asks you to help prepare plants for the café swap. Nell lends you the Sunday book. “Let Imani write the garden page her way.”', description: 'The familiar garden path continues to a small greenhouse, its panes bright with soft morning light.' },
        { title: 'Someone who knows the way', text: 'Imani is blind. She knows this garden well and has arrangements that work for her. Today she is the person showing you around.', description: 'Tools have established places. A line of pots has been moved after cleaning, partly across a route.' },
        { title: 'Learn before changing', text: 'Explore with Imani and prepare the labels. In the optional “A moment as Imani”, follow her familiar strategy towards her own gardening goal. “Return to the Sunday book” restores your adult-child role. The screen never becomes a blindfold maze.', description: 'A tray of seedlings waits on the workbench. There is room for two people to work side by side.' }
      ]
    },
    {
      id: 'grief', title: 'The next Sunday', tale: 'Tale V', act: 'Act III · What stays',
      subtitle: 'A later return · An optional tale about loss',
      summary: 'Return to familiar places after Nell’s death. There is no required ritual: choose company, an object, practical help, quiet, or leave immediately.',
      room: 'kitchen', rooms: ['kitchen', 'sitting', 'garden'],
      objectives: [{ flag: 'griefComplete', label: 'Stay as long as you wish, then leave this tale', room: 'sitting', object: 'table' }],
      entries: {
        nell: entry('griefc_arrival'), mugs: entry('griefc_mug'), cake: entry('griefc_recipe'), radio: entry('griefc_quiet'),
        sam: entry('griefc_sam'), table: entry('griefc_leave'), photo: entry('griefc_letter', 'griefc_letter_again', 'griefLetter'), record: entry('griefc_record'),
        imani: entry('griefc_imani'), flowers: entry('griefc_flowers'), bench: entry('griefc_bench')
      },
      completeFlag: 'griefComplete',
      bridge: 'You do not have to finish grieving to continue living. The final tale offers an ordinary gathering, with no demand to explain what you feel.',
      contentNote: 'Nell has died between visits. This optional tale names her death and includes an empty place, a remembered object and practical offers of support. It does not depict her death. Skip without losing the ending or journal. Enter only if this is right for you now.',
      cutscene: [
        { title: 'A later return', text: 'Time has passed. Nell has died. This is her particular story, not an outcome shared by everyone living with a disability or condition. No scene of her death is shown.', description: 'The kitchen is still. The blue mug is in its cupboard, and sunlight reaches the same place on the table.' },
        { title: 'Nothing you must do', text: 'Sam and Imani have come with you. You can make tea, leave things untouched, speak, sit quietly, or leave. None of these choices measures love or progress.', description: 'The Sunday book is closed. No list waits beside it. A chair is available near the door.' },
        { title: 'At your own pace', text: 'You can leave this tale at any time, including now. Support and the plan remain available. Your own life need not resemble this fictional family’s experience.', description: 'The kitchen, sitting room and garden are open. There is no clock or required route.' }
      ]
    },
    {
      id: 'still', title: 'Still here', tale: 'Tale VI', act: 'Act III · What stays',
      subtitle: 'Another ordinary Sunday · A page still open',
      summary: 'Plan a gathering that belongs to the people coming. Choose something ordinary to keep in the book, then decide whether there is anything you want to take into daily life.',
      room: 'garden', rooms: ['garden', 'street', 'cafe', 'sitting'],
      objectives: [
        { flag: 'stillInvitation', label: 'Make an invitation with room for choice', room: 'cafe', object: 'noticeboard' },
        { flag: 'stillArrangement', label: 'Ask what would work for this gathering', room: 'garden', object: 'imani' },
        { flag: 'stillMoment', label: 'Choose an ordinary moment for the book', room: 'garden', object: 'bench' },
        { flag: 'stillComplete', label: 'Bring the Sunday book to the table', room: 'sitting', object: 'table' }
      ],
      entries: {
        noticeboard: entry('still_invitation', 'still_invitation_again', 'stillInvitation'), imani: entry('still_arrangement', 'still_arrangement_again', 'stillArrangement'),
        bench: entry('still_moment', 'still_moment_again', 'stillMoment'),
        table: entry('still_table', 'still_table_again', 'stillComplete', ['stillInvitation', 'stillArrangement', 'stillMoment'], 'still_wait'),
        sam: entry('still_sam'), photo: entry('still_book'), record: entry('still_record'), flowers: entry('still_flowers'),
        host: entry('still_host'), menu: entry('still_menu'), cafetable: entry('still_cafe'), samcafe: entry('still_sam'),
        notice: entry('still_street'), planter: entry('still_street'), streetbench: entry('still_street'), gate: entry('still_street')
      },
      completeFlag: 'stillComplete',
      bridge: 'The book has room for another Sunday. Your journal, resources and optional takeaway remain here whenever you want them.',
      cutscene: [
        { title: 'Another ordinary Sunday', text: 'You return to the garden with Ruby’s book. There are familiar names in its margins and space for new ones. Sam and Imani are planning another gathering.', description: 'The greenhouse catches the light. On the bench, the notebook is held open by a clean mug.' },
        { title: 'What makes a place', text: 'A good gathering does not happen because everyone needs the same thing. It happens when people can say what works, contribute, change their minds and come as they are.', description: 'A few chairs can be moved. A written invitation waits to be finished. There is space to choose company or a quiet corner.' },
        { title: 'A page of your own', text: 'Make the invitation, agree the arrangement and choose an ordinary moment for the book. Then meet at the sitting-room table. You will not be asked to promise a better life or feel a particular way.', description: 'The final page is not headed The end. It is headed Next time.' }
      ]
    }
  ];

  const nodes = {
    hearing_sam: n('Sam', 'The drawing he brought', [
      'Sam unfolds a sketch of Nell’s blue mug and his badly painted robin cup. Beneath them he has drawn two speech bubbles, both empty. “Ruby can write the dialogue. Her jokes are better than mine. Do not tell Nell I admitted that.”',
      'A burst of conversation rises from the counter. Sam looks back towards you. “I want to help plan the swap, but I’m already working quite hard to keep up. Can we sort out where we sit before everyone arrives?”'
    ], [next('Ask Sam what would work in this café', 'hearing_preference'), next('Suggest that he can just watch everyone’s lips', 'hearing_assume'), end('Look around, then come back')]),
    hearing_assume: n('Sam', 'Not a complete transcript', [
      '“Seeing a face helps me. It doesn’t turn every word into subtitles,” Sam says. “People turn away, cover their mouths, talk together. And concentrating takes energy.”',
      'Sam’s pencil is still resting on the empty speech bubble. He had been about to tell you what Ruby might write there. You have not lost the conversation, but for a moment it has become about your assumption instead of his drawing.'
    ], [next('Say, “I assumed. What would help here?”', 'hearing_preference'), end('Pause the conversation for now')]),
    hearing_preference: n('Sam', 'His preferences, today', [
      '“A spot away from the counter. Faces in the light, without everyone looking straight into the window. One person talking at a time. And put any dates or changed plans in writing.”',
      '“I don’t want a special silent corner on my own. I came for the people.” He taps the empty speech bubbles. “And ask if I miss something. Don’t decide it wasn’t worth repeating.”',
      'These are Sam’s preferences in this room today. They are not a set of instructions for every deaf or hard-of-hearing person.'
    ], [end('Agree to plan the space with Sam', ['hearingPreference'])]),
    hearing_sam_again: n('Sam', 'Still part of the planning', [
      '“A quieter group table, faces I can see, one voice at a time, and the details written down,” Sam says. “That gives me a better chance. It doesn’t mean I will catch everything.”',
      'He adds a miniature biscuit tin to the drawing. “The host wants a poster for the swap. I could do that. You deal with whether anyone is allowed to bring another mint plant.”'
    ], [end('Return to arranging the gathering'), next('Look again at Sam’s preferences', 'hearing_preference')]),
    hearing_menu: n('The café', 'The missing choice', [
      'The printed menu lists drinks. Today’s cakes and soups were announced over the counter and are not written anywhere. The complete story information is available to you: orange cake, oat biscuits and vegetable soup. Sam tells you he missed the announcement.',
      'He does not need you to choose his lunch. The question is how the café can make the choice available to him.'
    ], [next('Ask the host for the options in writing', 'hearing_menu_written'), next('Order the same thing for Sam as for yourself', 'hearing_menu_takeover'), end('Leave the menu for a moment')]),
    hearing_menu_takeover: n('Sam', 'My lunch, please', [
      '“I might not want what you’re having,” Sam says. “Tell me the choices. Then I can do the important work of taking too long over them.”',
      'The host, Mo, puts down a pad. “We can write the daily options out. People should not have to catch an announcement to order.”'
    ], [next('Ask for a written list everyone can use', 'hearing_menu_written'), end('Come back to the menu later')]),
    hearing_menu_written: n('Mo, the café host', 'Information that stays', [
      'Mo writes the daily options beside the drinks and reads them with Sam to check nothing is missing. Sam chooses the soup. “See? An entirely unexpected decision. It even surprised me.”',
      'Mo props the list beside the till instead of putting the pad away. Sam returns to his sketch, adding steam above the mugs. You leave a place in the book for his drawing; the lunch he chose is on its way.'
    ], [end('Leave the complete menu available', ['hearingMenu'])]),
    hearing_menu_again: n('The café', 'A choice, not a favour', [
      'The daily options are written beside the drinks. Another visitor stops to read them without asking anyone to repeat the announcement.',
      'Sam has chosen his lunch and returned to his poster sketch. The adjustment belongs to the place now; it does not require him to keep explaining himself.'
    ], [end('Return to the café')]),
    hearing_host: n('Mo, the café host', 'Where shall we meet?', [
      '“We can use the book corner,” Mo says. “It is farther from the counter. There’s space to turn the chairs so the group can see one another.”',
      'You describe Sam’s preferences rather than his diagnosis. Mo asks whether he would like to check the arrangement. This is a conversation with him, not a private plan about him.'
    ], [next('Ask Sam and Mo to arrange the group table together', 'hearing_space'), next('Reserve the quiet corner only for Sam', 'hearing_separate'), end('Look at the space first')]),
    hearing_separate: n('Sam', 'Bring the people too', [
      '“I’d be able to hear very little extremely clearly,” Sam says. “Could we move the gathering, not just me?”',
      'Mo draws two chairs towards the corner table. You notice how quickly an adjustment can become isolation if the shared activity is left behind.'
    ], [next('Arrange the whole group together', 'hearing_space'), end('Pause and come back')]),
    hearing_space: n('Sam and Mo', 'A place in the conversation', [
      'Sam tries a chair, notices the light behind your face, and suggests turning the table slightly. Mo checks that the new arrangement leaves the route to the counter clear. You move one chair; Sam moves another.',
      'The room is still a café. Cups clatter and people arrive. “This is better,” Sam says. “And if it gets tiring, I might take a break. That doesn’t mean the afternoon has failed.”'
    ], [end('Keep the agreed group arrangement', ['hearingSpace'])]),
    hearing_host_again: n('Mo', 'An arrangement to keep', [
      'The book-corner table is ready. Mo has noted why the group chose it, so another staff member will not move everyone back beside the counter.',
      '“We can ask the next group what they need too,” Mo says. It is a modest change to the café’s routine, not a promise that one arrangement will suit every visitor.'
    ], [end('Return to the café')]),
    hearing_notice: n('The noticeboard', 'A changed plan', [
      'Mo comes from the back room with an update. The plant swap, on the Saturday after next, will start at two rather than three: the room is needed later. Mo mentions it to the nearest visitors, then returns to the counter.',
      'Sam is discussing his poster at the far end of the room. The noticeboard still shows the old time. This time nobody has asked you to fix anything.'
    ], [next('Confirm the details and update the notice with Mo', 'hearing_notice_change'), next('Assume the news will reach everyone', 'hearing_notice_wait'), end('Think about it and return later')]),
    hearing_notice_wait: n('The café', 'What the old notice says', [
      'Sam looks at the board and adds “three o’clock” to his sketch. He has used the information available to him. “Does this look right?” he asks.',
      'There is time to check together. The missed update is not evidence that Sam was inattentive; the information changed without reaching him.'
    ], [next('Check the time and make the change visible', 'hearing_notice_change'), end('Pause the poster conversation')]),
    hearing_notice_change: n('Sam', 'Everyone has the same plan', [
      'You check the new time with Mo, then ask the group to pause. The board now says Saturday after next, two o’clock, neighbourhood café. Mo crosses out the old time clearly instead of putting a second notice beside it.',
      'Sam rubs out the old time on his poster. The paper is thin there now. “I nearly sent that to everyone,” he says. A visitor returning from outside stops to read the new notice. Sam turns the sketch back towards you. “Right. What do you think of the tomatoes?”'
    ], [end('Keep the revised invitation with the book', ['hearingNotice'])]),
    hearing_notice_again: n('The noticeboard', 'One clear version', [
      'The plant-swap notice has one date, one time and one place. Sam’s poster sits beneath it, with a drawing of an unusually ambitious tomato plant.',
      'You have practised the same principle in a different moment: a shared plan has to reach the people expected to take part.'
    ], [end('Return to the café')]),
    hearing_wait: n('The café table', 'Before everyone arrives', [
      'The table is here whenever you are ready. Ask Sam about this room, make the daily menu available, agree the group’s place with Mo, and check the changed plant-swap notice.',
      'These preparations are about participation, not achieving perfect conditions. The tale list shows what still needs attention and takes you directly to its location.'
    ], [end('Continue the café visit')]),
    hearing_table: n('Nell', 'The empty speech bubbles', [
      'Nell and Imani arrive. Sam shows them the mug drawing. Ruby’s page now has the blue mug, the robin cup and speech bubbles waiting for her words. “What shall we put in?” Nell asks.',
      'Sam begins a story about painting the cup. The counter becomes noisy; he asks for the last question again. Nobody sighs or announces a lesson. Imani repeats it, and the story continues.',
      'You write beneath the drawing: Everyone gets to add something. Not because you have made the café perfect, but because Sam’s contribution no longer depends on pretending he heard everything.'
    ], [end('Add the café page to the Sunday book', ['hearingComplete'])]),
    hearing_table_again: n('The café table', 'A contribution, not an example', [
      'Sam’s drawing is safely between the book’s pages. Nell has added a caption in the margin: The robin has improved with age. Sam disputes this on artistic grounds.',
      'Next Sunday, Imani wants help preparing the plants. She has promised Ruby a garden page that does not consist entirely of warnings about mint.'
    ], [end('Stay at the café a little longer')]),
    hearing_street: n('The street', 'A public invitation', [
      'The café window advertises a plant swap. Beneath it is a handwritten addition: Bring a cutting, take a cutting, or come for a cup of tea. You do not have to arrive with something to deserve a place.',
      'You think Ruby would underline that last part. The notebook is in your bag, collecting practical arrangements as well as stories.'
    ], [end('Continue towards the café')]),
    hearing_planter: n('The street', 'Growing room', [
      'Someone has planted bulbs beneath a small street tree. The café has left space around the planter so people can pass without stepping into the road.',
      'The place is ordinary enough to overlook. That is part of what the Sunday book has started to change: not the value of things, but how much attention you give them.'
    ], [end('Keep exploring')]),
    hearing_bench: n('The street', 'Outside for a moment', [
      'The bench faces the café window. You can sit here without losing your progress or anyone’s patience.',
      'Inside, Sam holds his sketch up at arm’s length. Through the glass you cannot hear the conversation, but you can see Mo making room on the table for it. When you are ready, the café is still there.'
    ], [end('Return when ready')]),
    hearing_gate: n('The street', 'A short walk', [
      'The gate leads back towards Nell’s house. The neighbourhood is small enough for familiar routines: tea at one place, plants at another, a neighbour noticed through a window.',
      'Today’s gathering is at the café. The place list can take you there directly; walking is an option, never an additional test.'
    ], [end('Keep exploring')]),
    hearing_home: n('The sitting room', 'A page beyond this room', [
      'The uneven-cake photograph is still on the shelf. The first Sunday established the book; today’s page is happening at the café.',
      'Nell has left a clean space on the table for the notebook when you return. It need not be finished to belong here.'
    ], [end('Continue the visit')]),

    sight_imani: n('Imani', 'The person who planted it', [
      'Imani lifts a tray towards the window. “I have grown enough for six gardens. Possibly seven if one of them is sensible.” She touches a gap in the row. “Lost those to a frost. I was absolutely certain the forecast was wrong.”',
      'She wants the greenhouse route, pots and seed labels ready for Saturday’s swap. Then there is a planter on the street to check. “I’ve been looking forward to this all week. Come and learn the way I do things. You can tell me about yours afterwards.”'
    ], [next('Ask Imani about the greenhouse route', 'sight_route'), end('Explore the garden together')]),
    sight_route: n('Imani', 'A familiar route', [
      'Imani describes the greenhouse: the door opens onto a clear central path, the workbench is on the left, and the pot shelf is at its far end. She locates the bench edge and moves along it with familiar confidence.',
      '“These are landmarks I use here. At another place I might use different information or ask someone. Don’t grab my arm if you think I’m going the wrong way. Talk to me first.” She asks you to describe where the seed tray is.'
    ], [next('Say, “On the left workbench, beside the small watering can”', 'sight_route_clear'), next('Say, “Just over there”', 'sight_vague'), next('Offer your arm without taking hers', 'sight_offer')]),
    sight_vague: n('Imani', 'A direction she can use', [
      '“Over there tells me where your attention is. Not where the tray is.” Imani waits without making a lesson of your mistake. “Tell me the surface it’s on and what it’s beside.”',
      'You look again. The useful information was available all along; it needed a different description.'
    ], [next('Describe the left workbench and watering can', 'sight_route_clear'), end('Pause and look around')]),
    sight_offer: n('Imani', 'An offer can be declined', [
      '“Thanks, but I don’t need guiding in here,” Imani says. “I’d like you to tell me where you put the seed tray, though.”',
      'You keep your hands to yourself. Help has not failed because it was declined. You can still be useful in the way she actually requested.'
    ], [next('Give a clear location for the seed tray', 'sight_route_clear'), end('Leave room for Imani to continue')]),
    sight_route_clear: n('Imani', 'Information, then choice', [
      '“Left workbench, beside the small watering can. Got it.” Imani finds the tray and checks its edge. She invites you to feel the raised marker on one corner; it tells her how she set out the rows.',
      '“I made this system. That’s why it works for me. Someone else might prefer another one.” You sketch the route in Ruby’s book with Imani’s words beside it, so the page is not dependent on a picture alone.'
    ], [end('Keep Imani’s described route in the book', ['sightRoute'])]),
    sight_route_again: n('The greenhouse', 'The route is still hers', [
      'Door, clear central path, workbench on the left, shelf at the far end. You know the arrangement now, and why an unexplained change could make a familiar place less predictable.',
      'Imani’s route remains a practical tool, not a test for you to perform blindfolded. The room list and full descriptions stay available throughout.'
    ], [end('Return to the greenhouse')]),
    sight_pots: n('Imani', 'A helpful rearrangement', [
      'After cleaning, someone has set a row of pots across part of the central path. Nothing is broken, and the pots look tidy. They are simply not where Imani expects them.',
      '“I found the first one with my cane,” she says. “Please don’t now redesign the whole greenhouse to help me. Let’s agree where these go.”'
    ], [next('Ask which shelf she wants them returned to', 'sight_pots_agree'), next('Start moving everything out of the greenhouse', 'sight_pots_takeover'), end('Leave the arrangement unchanged for now')]),
    sight_pots_takeover: n('Imani', 'A different kind of disruption', [
      '“Hang on. I still need the pots.” Imani puts a hand on the workbench. “Moving everything means I have to learn another arrangement, and we still have plants to prepare.”',
      'The problem is a blocked route and an unexplained change, not the existence of objects in a blind person’s life. You can ask before moving the next one.'
    ], [next('Agree the pot shelf with Imani', 'sight_pots_agree'), end('Stop and return to this later')]),
    sight_pots_agree: n('Imani', 'Back where they belong', [
      'Imani asks for the pots on the lower shelf, grouped by size. You move them together, describing the last small stack. The central route is clear again, without stripping the room of its useful things.',
      'You leave a simple note for anyone helping here: Keep this route clear; ask before changing the arrangement. “That saves me having the same conversation every week,” Imani says.'
    ], [end('Keep the agreed route and storage arrangement', ['sightPots'])]),
    sight_pots_again: n('The greenhouse', 'Predictable, not empty', [
      'The pots are on the lower shelf, tools have their usual places, and the central route is clear. It is still a busy greenhouse, full of things Imani uses.',
      'A useful adjustment has preserved her work rather than removing it. You can find something now because you asked where it belongs.'
    ], [end('Continue in the greenhouse')]),
    sight_seeds: n('Imani', 'Names on a tray', [
      'The seed packets have colourful pictures but small, crowded labels. Imani has already chosen the varieties. She asks you to read the names and sowing details so she can make the labels she wants.',
      '“People sometimes assume all blind people read braille. I don’t use it for these labels. I use raised shapes and a list I can read with my own tools. Ask before spending an afternoon making a system for someone.”'
    ], [next('Read the names and ask how to pair labels with pots', 'sight_labels'), next('Suggest choosing plants for her from the pictures', 'sight_seed_assume'), end('Come back to the labels')]),
    sight_seed_assume: n('Imani', 'Already chosen', [
      '“I chose these for their smell, their growing conditions, and because I like them. Colour can matter to me too; blindness does not mean everyone has no vision or no interest in colour.”',
      'She passes you a packet. “Today I need the printed information. We can talk about your favourite plants while we work.”'
    ], [next('Read the packet and follow Imani’s label plan', 'sight_labels'), end('Pause the task')]),
    sight_labels: n('Imani', 'Two people, one task', [
      'You read the packet names and instructions at Imani’s pace. She makes the raised markers and pairs them with her own list. You add clear, large-print names for the visitors who will use those.',
      'The labels do not all communicate in one way. “Now you can take some seedlings home,” Imani says. “If yours die, I will be supportive for approximately ten seconds.” The Sunday book gets the method, the names, and her permission to keep that line.'
    ], [end('Leave the labelled seedlings ready for the swap', ['sightLabels'])]),
    sight_seeds_again: n('The greenhouse', 'Several ways to know', [
      'The tray has Imani’s raised markers and paired list, alongside readable printed names. There is no single label claimed to solve access for everybody.',
      'The seedlings still need watering, light and someone who remembers that mint is an ambitious neighbour. Access has made the shared task possible; it has not replaced the gardening.'
    ], [end('Continue exploring')]),
    sight_street: n('The street', 'A different familiar route', [
      'Outside the café, a delivery crate has been left between the planter and the wall. People are stepping around it. Imani has not reached it yet.',
      'This is not the greenhouse. There is no labelled task asking you to remember her preference. The crate belongs to the café, and you can speak to Mo before changing the public path.'
    ], [next('Tell Mo about the crate and agree a clear storage place', 'sight_street_clear'), next('Move it to the other side of the narrow path', 'sight_street_shift'), end('Look at the route before deciding')]),
    sight_street_shift: n('The street', 'The same barrier, elsewhere', [
      'The crate would still be on the walking route, only in a different place. A person following the other edge could now encounter it instead.',
      'Mo comes to the doorway. “That’s ours. There is space in the stock area.” You can make the route more predictable without creating another surprise.'
    ], [next('Agree to keep the crate in the stock area', 'sight_street_clear'), end('Pause and return later')]),
    sight_street_clear: n('Mo and Imani', 'An ordinary clear path', [
      'Mo takes the crate into the stock area and checks that deliveries will not be left on the path. When Imani arrives, you tell her what changed instead of silently steering her around it.',
      '“Thanks,” she says. “Now I can concentrate on whether anyone has brought another tray of mint.” The route is simply usable. Nobody needs a ceremony for having somewhere to walk.'
    ], [end('Keep the public route clear', ['sightTransfer'])]),
    sight_street_again: n('The street', 'Room to pass', [
      'The delivery crate is stored inside. It has left a dry rectangle on the paving. Imani passes the planter on her way back to the garden without needing to negotiate a new obstacle.',
      'Mo props open the café door to ask which seedlings are hers. They begin discussing the swap across the threshold. The clear path has made room for a conversation about plants.'
    ], [end('Return to the garden when ready')]),
    sight_finish: n('Imani', 'What the page should say', [
      'Back in the greenhouse, Imani reads through the page with you. It has her route, the label arrangement and the story of the crate. “Good. Now write down which tomato I actually like. Otherwise Ruby will think the whole afternoon was about moving furniture.”',
      'You add her favourite variety from the packet and the date you planted it together. Imani chooses one seedling for Ruby. “She can tell me how it grows. Or why it didn’t. Both are gardening.”',
      'You came to help. You leave knowing a route, a person and how little useful help begins with deciding that you already understand.'
    ], [end('Add Imani’s garden page to the Sunday book', ['sightComplete'])]),
    sight_finish_again: n('Imani', 'Something to grow', [
      'Ruby’s seedling waits beside the book. Imani has suggested where it might grow at your home, then left the decision to you.',
      'The garden will change over time. Asking what works will remain useful when an old arrangement no longer does.'
    ], [end('Spend a little longer in the garden')]),
    sight_flowers: n('The garden', 'The rosemary from the table', [
      'The rosemary you carried inside on the first Sunday is growing beside the path. Imani says you can take a little for Ruby to compare with the pressed sprig in the book.',
      'You ask before cutting it. “Yes, that bit,” she says, then describes which stem. Familiarity is not permission to make every decision for someone.'
    ], [end('Leave the plant growing')]),
    sight_bench: n('The garden', 'A place between jobs', [
      'There is soil on the bench where a pot stood earlier. You brush it off before sitting. From here the greenhouse is close enough for conversation without having to keep working.',
      'Imani talks about the time she grew too many courgettes. Nell began leaving the gate shut as a joke; the vegetables still found their way inside. It is a story about neighbours, not access needs.'
    ], [end('Return when ready')]),
    sight_notice: n('The street', 'The poster from last week', [
      'Sam’s plant-swap poster now shows the confirmed time in clear writing. Imani asks you to read the small addition about where plants should be left.',
      'One useful change has not made every part of the notice accessible. You read what she asks, then suggest Mo offer the information in other formats when people need it.'
    ], [end('Continue along the street')]),
    sight_streetbench: n('The street', 'Not a demonstration', [
      'Imani rests beside you for a moment. “You don’t have to tell Ruby to close her eyes to understand the garden,” she says. “Tell her what we grew and why we put things where we did. She can ask me the rest.”',
      'You leave that sentence in the book as Imani said it. A conversation remains open where a simulation might have claimed to finish it.'
    ], [end('Keep the conversation open')]),
    sight_gate: n('The garden gate', 'Ask before guiding', [
      'The gate opens onto the street. If Imani wants guidance somewhere unfamiliar, she will tell you. You can offer your arm and ask how she prefers to be guided; you do not need to take hold of her.',
      'Today she knows this route. You hold the gate and say where you are, leaving room for her to pass.'
    ], [end('Continue exploring')]),

    memory_nell: n('Nell', 'Let me tell you', [
      'Nell closes the Sunday book so you will look at her. “I have dementia. I wanted to tell you in my own words, before we all started speaking around it.” You knew about the appointments. You notice your hand tighten on the back of the chair. Nell notices too, and waits.',
      '“Some days I lose my place doing something I know. Sometimes I know what I mean and can’t find the word. I’m frightened about some of it. I’m also tired of every conversation becoming an appointment.”',
      'She puts her hand on the recipe. “Today, I would like to make the icing with you. We can make it easier. We don’t need to pretend nothing has changed.”'
    ], [next('Ask which part she would like to do', 'memory_choice'), next('Say you will take over all the baking from now on', 'memory_takeover'), next('Ask whether she wants to talk or bake first', 'memory_listen')]),
    memory_takeover: n('Nell', 'Still my afternoon', [
      '“Not all of it,” Nell says. “We might need to change things. But please don’t decide every future Sunday from this one.”',
      'You realise you were trying to remove your uncertainty by making a rule. Nell is asking for a smaller, more immediate conversation: what would work for her today.'
    ], [next('Say, “You’re right. Which part would you like?”', 'memory_choice'), end('Pause the conversation')]),
    memory_listen: n('Nell', 'Room for both', [
      '“A little of both. You don’t have to fix what I’ve just told you. Sit with it for a minute.” The two of you stand at the familiar worktop without filling every gap.',
      'Then Nell opens the bowl cupboard. “I still want the icing. And I want to be allowed to change my mind halfway through.”'
    ], [next('Ask how she would like to share the task', 'memory_choice'), end('Give the conversation a little space')]),
    memory_choice: n('Nell', 'What works today', [
      '“I’ll stir if you set out what we need. One thing at a time, please. If I stop, ask whether I want a reminder. Don’t keep testing me to see what I remember.”',
      'You agree that resting or buying a cake another day would not mean losing Sunday tea. Nell turns the notebook towards you. “Write the changes next to the old recipe. We’re allowed an amendment.”'
    ], [end('Agree to follow Nell’s lead today', ['memoryChoice'])]),
    memory_nell_again: n('Nell', 'More than an appointment', [
      '“Ruby has sent another drawing of the house. This time the garden is bigger than the building. I approve of the priorities.” Nell wants to hear how your daughter is doing, not only answer questions about herself.',
      'You sit alongside her instead of standing over the worktop. There are things to worry about, and still other things worth talking about.'
    ], [end('Keep the afternoon open'), next('Check what Nell would like to do', 'memory_choice')]),
    memory_recipe: n('Nell', 'The familiar card', [
      'The old card says: Mix the icing sugar and juice, stir until smooth, spread over the cooled cake. It is a short sentence, but today Nell loses track of which part she has done.',
      'She looks between the bowl and the card. “Where have I got to?” The game does not hide the answer from you or make you fail a task. Nell has asked for help keeping her place.'
    ], [next('Offer one step and ask if she wants to continue', 'memory_steps'), next('Ask her to prove she remembers what went in', 'memory_quiz'), next('Offer to leave the icing and have the cake as it is', 'memory_rest')]),
    memory_quiz: n('Nell', 'Not a test', [
      '“I just told you I’d lost my place.” Nell puts down the spoon. “Asking again, in a different voice, doesn’t tell me what to do next.”',
      'You can stop testing and offer the information she asked for. There is no penalty or disappearing progress. A conversation can change direction.'
    ], [next('Say sorry and offer a single next step', 'memory_steps'), next('Ask whether she would rather stop for now', 'memory_rest'), end('Pause and return later')]),
    memory_steps: n('Nell', 'One thing at a time', [
      '“The sugar and juice are in the bowl,” you say. “Would you like to stir, or have me do it?” Nell chooses to stir. You wait, then ask before offering the next step.',
      'Together you make a short card with one action on each line and a place marker Nell can move. It is an arrangement to try, not a promise it will always help. “Today, that’s useful,” she says. “Tomorrow, ask me again.”'
    ], [end('Keep the adapted recipe beside the original', ['memoryRecipe']), next('Check whether Nell would like a break', 'memory_rest')]),
    memory_rest: n('Nell', 'Tea does not depend on icing', [
      '“Let’s stop there,” Nell says. “The cake is still cake.” You cover the bowl and agree to serve it as it is. There is no lost point, disappointed ending or requirement to try harder.',
      'On the new card you write the option she chose: We can leave this part. The book records an afternoon people can adapt, not a performance they must finish.'
    ], [end('Keep the simpler plan Nell chose', ['memoryRecipe'])]),
    memory_recipe_again: n('The kitchen', 'An amendment, not an erasure', [
      'The original recipe and the new, simpler card are side by side. They hold different possibilities: one step at a time, help when wanted, or leaving a part of the task undone.',
      'The old margin note still reads Let them do the icing. Underneath, Nell has added: Ask first. Her handwriting belongs on the new page too.'
    ], [end('Continue the afternoon')]),
    memory_radio: n('Nell', 'Too many things at once', [
      'The radio presenter is talking while you discuss the recipe. Nell stops trying to answer both. “Could we have less going on? I can’t follow this and that together today.”',
      'Your own sound setting remains separate. You can make the fictional room calmer even when you play with all audio off.'
    ], [next('Ask whether she wants the radio off or lower', 'memory_radio_agree'), next('Switch everything off without asking', 'memory_radio_check'), end('Return to the room arrangement later')]),
    memory_radio_check: n('Nell', 'Let me choose the quiet', [
      '“The radio off would be lovely. You don’t have to stop everyone talking,” Nell says. “I still like having people here.”',
      'You check what she meant. Calm need not mean an empty room or a day without company.'
    ], [next('Agree a quieter background with Nell', 'memory_radio_agree')]),
    memory_radio_agree: n('Nell', 'Less competing for attention', [
      'Nell chooses to turn the radio off while you bake. You clear the unused utensils together and leave the things she wants within reach.',
      'The change does not remove every difficulty. It reduces one demand in this moment. Nell picks up the spoon again, and you leave her time to choose what comes next.'
    ], [end('Keep the calmer arrangement for this visit', ['memoryRoom', 'quiet'])]),
    memory_radio_again: n('The kitchen', 'A quieter background', [
      'The radio is off for the shared task. There is space on the worktop, and you are not speaking over another voice.',
      'These are choices Nell made for today. A future visit can begin with another question rather than assuming the same setting always suits her.'
    ], [end('Return to the kitchen')]),
    memory_invitation: n('Nell', 'Not a question to catch her out', [
      'Beside the photograph, the Sunday book is open to Ruby’s drawing of the house. Nell suggests meeting you, Sam and Imani at the neighbourhood café next weekend. “The book could use a page outside this house.” A few minutes later she asks what day you discussed.',
      'You could treat the question as something she ought to know. Or you could answer the thing she is asking and work out how she wants the plan kept.'
    ], [next('Say the plan calmly and offer to write it together', 'memory_invitation_write'), next('Say, “We just went through this, don’t you remember?”', 'memory_invitation_repair'), end('Pause the invitation conversation')]),
    memory_invitation_repair: n('Nell', 'The question she asked', [
      'Nell looks down at the drawing. “I’m asking because I’m not sure.” You hear the difference between checking a plan and being asked to account for a difficulty.',
      'You cannot guarantee the perfect reply. You can stop, use a calm voice, and answer without making the uncertainty a fault.'
    ], [next('Say, “Sunday. Let’s put it where you’d like it”', 'memory_invitation_write'), end('Give the conversation some space')]),
    memory_invitation_write: n('Nell', 'Her invitation', [
      'Together you write a simple invitation: Nell, you, Sam and Imani, next Sunday at three, at the neighbourhood café. Nell chooses to keep a copy beside the kitchen calendar and asks you to confirm the details closer to the day.',
      '“And bring the book,” she says. “Sam promised a drawing. I want to see whether his robin has improved.” You add it. This is still an invitation Nell is making, not a schedule other people have imposed on her.'
    ], [end('Keep Nell’s chosen invitation in the book', ['memoryInvitation'])]),
    memory_invitation_again: n('The sitting room', 'A plan you made together', [
      'The invitation has a clear day, place and shared activity. A copy is where Nell asked for it, with a plan to check in again.',
      'Writing something down is not a guarantee that every uncertainty will disappear. It is one agreed support, alongside continuing to listen.'
    ], [end('Return to the visit')]),
    memory_wait: n('The table', 'Ask about this afternoon', [
      'Before sitting down, talk with Nell about what she wants, agree how to approach the recipe, make the kitchen calmer and prepare her invitation with her.',
      'None of those tasks asks Nell to pass a test. If she chooses to leave the icing unfinished, that is a completed decision, not a failed recipe.'
    ], [end('Continue at Nell’s pace')]),
    memory_table: n('Nell', 'The same table, differently', [
      'You bring the cake to the table as you agreed. Nell has her blue mug. Sam asks before moving a chair; Imani describes where she has set the flowers. These are small habits people have begun to share.',
      'Nell looks through the Sunday book. “I don’t want this to become a book about what I can’t do,” she says. You turn to the new page: her choice, her amended recipe, her invitation to the café.',
      '“Good.” She traces the old margin note with one finger. “Leave room for the next amendment.” The afternoon has been different. It has still belonged to her as well as to you.'
    ], [end('Keep both versions of the recipe', ['memoryComplete'])]),
    memory_table_again: n('The table', 'There is no perfect script', [
      'The new recipe page stays beside the old one. The visit has included uncertainty, a changed plan and something enjoyable.',
      'Your journal can remind you to ask, give time and respect choice. It cannot tell you exactly what another person will need on another day.'
    ], [end('Stay a little longer')]),
    memory_mug: n('Nell', 'The choice you know to ask', [
      'You reach for the blue mug, then check. “This one today?” Nell nods. “Yes. And not too full.”',
      'A familiar preference is useful knowledge, not ownership of someone else’s decisions. You set the mug where she asks and leave the other cups for their owners to choose.'
    ], [end('Leave the mugs within reach')]),
    memory_sam: n('Sam', 'Company, not supervision', [
      'Sam has brought a drawing Ruby sent him. He wants Nell’s opinion on whether the robin cup should have a sequel.',
      '“We can help with things,” he says quietly to you. “We can also come round because we enjoy her company. She should not have to be a task for us to turn up.”'
    ], [end('Make room for their conversation')]),
    memory_record: n('Nell', 'An evening, not an exercise', [
      'Nell sees you look at the record sleeve. “Not now, thanks. I’d rather talk.” You leave it where it is.',
      'A meaningful object does not have to produce a reaction on demand. The note about kitchen dancing remains in the book without becoming a test of whether Nell remembers the same evening you do.'
    ], [end('Respect Nell’s choice')]),
    memory_imani: n('Imani', 'Her own words', [
      'Imani has asked Nell what she would like the neighbours to know. “She said she wants us to keep inviting her, even if she says no some days.”',
      'You agree not to fill every pause for Nell or discuss her as though she were not present. There may be times when support is needed; that does not make every conversation belong to someone else.'
    ], [end('Keep listening to Nell')]),
    memory_flowers: n('The garden', 'A changed season', [
      'Different flowers are open now. The first Sunday’s pressed rosemary is still between the pages, but the garden has not stayed in that afternoon.',
      'There is a temptation to make everything familiar stand still. Plants, people and useful arrangements keep changing. The book can hold an earlier page without demanding that today copy it.'
    ], [end('Return when ready')]),
    memory_bench: n('The garden', 'Your own pause', [
      'Outside, you let your shoulders settle. Caring about Nell does not mean every thought you have is generous, certain or composed. You can feel frightened and still return ready to listen.',
      'You do not need to write a private feeling into this game. The bench is simply a place to pause. General information and support links are available in the plan whenever you want them.'
    ], [end('Return to the visit when ready')]),

    griefc_arrival: n('The kitchen', 'The house you know', [
      'You have come back after Nell’s death. Sam and Imani are here. On the kitchen calendar, Nell’s last reminder is still underlined. You know which cupboard door sticks and how hard to pull it; your hand reaches for it before you decide whether you want tea.',
      'The blue mug is in the cupboard. The Sunday book lies on the table. You can touch nothing, choose one thing, ask for company, or leave now.'
    ], [next('Look at the blue mug', 'griefc_mug'), next('Talk with Sam', 'griefc_sam'), leaveGrief()]),
    griefc_mug: n('The kitchen', 'Nothing valuable. Just mine.', [
      'You remember Nell saying the mug fitted her hand. Its glaze is ordinary blue. It is possible to look at it and feel many things, one thing, or very little.',
      'You can set it on the table or leave it in the cupboard. Neither choice proves how much you loved her. You can choose differently another day.'
    ], [next('Put the mug on the table', 'griefc_mug_out', ['griefMugOut']), next('Leave the mug in the cupboard', 'griefc_mug_away', ['griefMugAway']), end('Leave this choice for another time'), leaveGrief()]),
    griefc_mug_out: n('The kitchen', 'A place for it today', [
      'You put the blue mug near the window, handle turned towards the chair. You used to do that without thinking. Today you notice the angle of it.',
      'Sam sees the mug and does not ask what it means. He sets down the cups you are using beside it. You can leave it, move it, or return to it later; nothing has to be settled by putting it here.'
    ], [end('Leave the mug there for now'), next('Choose company or quiet', 'griefc_sam'), leaveGrief()]),
    griefc_mug_away: n('The kitchen', 'A place for it today', [
      'You leave the mug in the cupboard and close the door. The small click of the latch is familiar. There is no deadline for opening it again, and no rule that says you must.',
      'Sam asks which cup you would like for your own tea. It is a small, answerable question. You can choose one without deciding anything larger.'
    ], [end('Leave the cupboard closed for now'), next('Choose company or quiet', 'griefc_sam'), leaveGrief()]),
    griefc_recipe: n('The Sunday book', 'The handwriting in the margin', [
      'The original recipe still says Let them do the icing. Beneath it are Nell’s later notes: Stay and watch. Ask first. You remember writing beside her, not knowing which ordinary details would become hard to look at.',
      'You do not have to bake today. You can read the page, close the book, or leave a marker for another visit. A remembered activity is an invitation, not an obligation.'
    ], [next('Keep this page marked for another day', 'griefc_memory', ['griefMemory']), end('Close the book for now'), leaveGrief()]),
    griefc_memory: n('The Sunday book', 'A page you can return to', [
      'You leave a plain marker between the recipe pages. It keeps a place in a book, not a stage in grieving.',
      'Ruby might want to bake from it with you sometime. She might want a story, or something entirely different. You can ask when that day comes. Today does not have to contain the answer.'
    ], [end('Put the book down'), leaveGrief()]),
    griefc_sam: n('Sam', 'What would help this afternoon?', [
      '“I can stay,” Sam says. “We can talk about Nell, talk about the garden, or not talk. I can also go and check in another time.”',
      'He does not ask you to make him feel useful. You can choose company or quiet without looking after his feelings about the answer.'
    ], [next('Ask Sam to stay nearby', 'griefc_company', ['griefCompany']), next('Ask for some time alone', 'griefc_alone', ['griefQuiet']), next('Ask for help with one practical thing', 'griefc_practical'), leaveGrief()]),
    griefc_company: n('Sam', 'No need to perform a conversation', [
      'Sam stays. For a while he sorts the teaspoons, then stops because even that makes more sound than either of you wants. Neither of you apologises for the quiet.',
      'Later he says he still disagrees with Nell’s assessment of the robin cup. You might smile. You might not. He does not search your face for evidence that the visit is helping.'
    ], [end('Let Sam stay nearby'), next('Ask about practical help', 'griefc_practical'), leaveGrief()]),
    griefc_alone: n('Sam', 'A clear offer, left open', [
      '“All right,” Sam says. “Would it be okay if I checked in tomorrow? You don’t have to answer now.” He leaves the offer open and gives you space.',
      'Wanting quiet is not the same as wanting to be forgotten. You do not have to resolve that distinction for everyone today.'
    ], [end('Have some quiet time'), next('Look at an offer of practical help', 'griefc_letter'), leaveGrief()]),
    griefc_practical: n('Sam', 'Something specific', [
      '“I can bring a meal on Tuesday, or walk with you to pick up the things you need,” Sam says. “Or neither. You can tell me a different day would suit you.”',
      'An offer with a concrete shape can be easier to consider than a request to invent a list of everything you need. It still needs your consent. Sam writes the options on a card so you do not have to remember them now.'
    ], [next('Read the card without deciding yet', 'griefc_letter'), end('Thank Sam and leave the offer undecided'), leaveGrief()]),
    griefc_letter: n('A card from Imani and Sam', 'An offer you can decline', [
      'The card says: We can bring a meal, help with an errand you choose, or keep you company. No need to host us. Tell us what you do not want as well as what you do. We will ask again another day.',
      'There is no demand for a reply or promise that company will make grief smaller. The support links in your plan offer general information if you want more than this fictional scene.'
    ], [next('Keep the card for later', 'griefc_letter_kept', ['griefLetter']), end('Leave the card on the shelf'), leaveGrief()]),
    griefc_letter_kept: n('The sitting room', 'The offer remains', [
      'You put the card beside the book. Keeping it does not commit you to a meal, a conversation or feeling ready.',
      'You can ask for something different later. You can also use the plan’s public support links without telling this game anything about your own life.'
    ], [end('Return to the room'), leaveGrief()]),
    griefc_letter_again: n('The sitting room', 'No reply due', [
      'The card is still here. Meal, errand, company, or none of those today. The offer has not become a task you must complete.',
      'You can leave this visit now or spend time with another part of the house.'
    ], [end('Stay a little longer'), leaveGrief()]),
    griefc_quiet: n('The kitchen', 'The radio stays where it is', [
      'You do not have to turn the radio on to make the room feel normal. You do not have to keep it silent to make the visit meaningful.',
      'The game’s sound controls are still yours. Choose sound or silence for your own comfort, not because the story expects a particular atmosphere.'
    ], [end('Leave the room as it is'), leaveGrief()]),
    griefc_record: n('The sitting room', 'A note about an evening', [
      'Nell’s note about kitchen dancing has no final message hidden inside it. It describes a night when you were upset and she stayed with you while the tea cooked.',
      'You can remember that night without making it stand for every part of your relationship. People and relationships can hold tenderness, difficulty, unfinished things and ordinary afternoons together.'
    ], [end('Leave the record in its sleeve'), leaveGrief()]),
    griefc_imani: n('Imani', 'Something that is not a lesson', [
      '“Nell used to tell me I was growing enough beans for a small republic,” Imani says. “Then she’d ask whether I had a few spare.” She pauses. “I don’t know whether that’s the story you want today.”',
      'You can let the story sit between you, ask for another, or change the subject. Imani follows your lead instead of deciding how remembrance ought to work.'
    ], [end('Keep Imani company without asking for another story'), next('Go to the bench for some quiet', 'griefc_bench'), leaveGrief()]),
    griefc_flowers: n('The garden', 'Still growing', [
      'New stems have grown where you picked flowers on the first Sunday. Their presence does not explain Nell’s death or offer an answer to it. They are plants Imani is caring for.',
      'You can notice them, cut nothing, and go back inside. An ordinary living thing does not have to become a metaphor unless you want it to.'
    ], [end('Leave the flowers growing'), leaveGrief()]),
    griefc_bench: n('The garden', 'No clock on this', [
      'You sit where you sat on the first Sunday. The light is different because the day is different. There is no countdown until you should stand up.',
      'The game will not ask you to identify a stage, write about a private loss, or announce that you are ready to move on. Staying and leaving are both available.'
    ], [end('Remain in the garden view'), next('Ask for company', 'griefc_sam'), leaveGrief()]),
    griefc_leave: n('The sitting room', 'You can leave now', [
      'There is nothing you need to finish in this house. You may have opened the cupboard, read a note, spoken to someone, or done none of those things.',
      'The next tale is an ordinary gathering. Continuing to it does not mean grief has ended. You may also go straight to the plan, find support, or close the game.'
    ], [leaveGrief(), end('Stay in the house a little longer')]),

    still_invitation: n('The café noticeboard', 'Who gets to be expected?', [
      'Mo offers a clean card for another gathering. “What should this one say?” You have seen how a written plan can still leave out the information somebody needs.',
      'The card can name a time and place, describe the activity, and invite people to say what would help them take part. Nobody should have to bring a plant, a cheerful mood or a personal explanation to deserve an invitation.'
    ], [next('Write a clear invitation with a way to ask about access', 'still_invitation_written'), next('Keep the invitation small and personal', 'still_invitation_personal'), end('Return to the invitation later')]),
    still_invitation_written: n('Mo', 'Room to ask', [
      'Together you write the gathering’s time, place and plan: tea, plants and the Sunday book. Mo adds that people can ask about the space and request information in another form.',
      'You do not promise that every access need has already been met. You make it possible to ask, then agree that the answer deserves attention rather than a standard reassurance.'
    ], [end('Keep the clear invitation', ['stillInvitation'])]),
    still_invitation_personal: n('The Sunday book', 'One person is enough to begin', [
      'You choose a small invitation for the people already sharing the book. It names where and when, says what the afternoon might involve, and leaves room for someone to say no or suggest something else.',
      'Making room does not require organising a public event. An ordinary invitation can be clear, considerate and worth receiving.'
    ], [end('Keep the personal invitation', ['stillInvitation'])]),
    still_invitation_again: n('The noticeboard', 'An invitation, not a summons', [
      'The invitation says what is planned and leaves a way to ask questions. Accepting it is not compulsory, and declining does not end a friendship.',
      'You leave it where it can be found, with the details people need to make their own choice.'
    ], [end('Continue the afternoon')]),
    still_arrangement: n('Imani', 'Ask again', [
      'You know some things about Imani’s routes and Sam’s conversation preferences now. It would be easy to arrive with a complete plan and call it understanding.',
      'Imani says the table could go near the open door, leaving the garden route clear. Sam wants a place where he can see people without facing the bright window. Both are suggestions for this gathering, not permanent instructions.'
    ], [next('Agree the arrangement with the people using it', 'still_arrange'), next('Ask what happens if someone wants a different arrangement', 'still_change'), end('Look at the space before deciding')]),
    still_change: n('Imani', 'A plan can move', [
      '“Then we talk about it,” Imani says. “Sometimes needs do not fit neatly together. A quieter seat, a different time, information in another form. Don’t promise everything before asking.”',
      'You can begin with the people here and leave the arrangement open to revision. Attention is an ongoing part of access, not a certificate you earn once.'
    ], [next('Agree a plan people can change', 'still_arrange'), end('Pause the arrangement')]),
    still_arrange: n('Sam and Imani', 'Not all the same', [
      'Together you leave the route clear, turn chairs so faces are visible, and keep a quieter place nearby without sending anyone away from the group. The plan is written where it can be checked.',
      'Sam offers to set out cups. Imani brings the plants. You carry the Sunday book. Everybody contributes something, and nobody has to contribute in the same way.'
    ], [end('Keep the arrangement open to change', ['stillArrangement'])]),
    still_arrangement_again: n('The garden', 'A plan, not a rule', [
      'The route is clear and the group can see one another. A quieter place remains available. You have agreed to check again if something does not work.',
      'That last part matters as much as where the chairs stand.'
    ], [end('Return to the garden')]),
    still_moment: n('The Sunday book', 'What would you keep?', [
      'On the bench, the notebook falls open to a blank page. You have room for an ordinary moment, not a declaration about the meaning of your life.',
      'You can choose one of the shared moments below, or leave the page blank. The game saves predefined story progress only, never a private account or someone’s name.'
    ], [next('Keep the moment of making something together', 'still_moment_kept'), next('Keep the moment someone had time to finish speaking', 'still_moment_kept'), next('Leave the page open for another day', 'still_moment_blank')]),
    still_moment_kept: n('The Sunday book', 'Something small enough to do', [
      'You mark a place for an ordinary shared moment. It does not have to be the best afternoon or the most important conversation. It is something that happened because people had time for one another.',
      'The page cannot tell you to be grateful on demand. It can make a little room for noticing, if that is useful to you.'
    ], [end('Keep a place for this kind of moment', ['stillMoment'])]),
    still_moment_blank: n('The Sunday book', 'A blank page is allowed', [
      'You leave the page open. Not every experience needs to be turned into a lesson while it is happening.',
      'There will be no missing star in your journal. The book is a shared thing people can return to, not evidence that you felt the correct emotion.'
    ], [end('Leave the page open', ['stillMoment'])]),
    still_moment_again: n('The bench', 'No better feeling required', [
      'The notebook rests beside you. You have made room for an ordinary moment, including the option of a page left blank.',
      'There is no requirement to make a promise. When you are ready, the sitting-room table is waiting for the gathering.'
    ], [end('Return when ready')]),
    still_wait: n('The table', 'Before you gather', [
      'Prepare an invitation at the café, ask Sam and Imani about the arrangement in the garden, and choose an ordinary moment—or a blank page—for the book at the bench.',
      'Then bring the book here. You can use the tale’s contents to go directly to any of those places.'
    ], [end('Continue the final Sunday')]),
    still_table: n('The Sunday book', 'Next time', [
      'You set the book between the cups. The first page holds Nell’s recipe. Later pages hold Sam’s drawing, Imani’s growing notes, a changed plan and room for choices you did not expect to make.',
      'Ruby will find her own drawings between pages in other people’s handwriting. Sam has left her the empty speech bubbles. Imani has marked a place for a photograph of whatever grows. Nell’s margin note is still there: Stay and watch. You leave your own chair pulled out, ready to sit rather than stand in the doorway.',
      'Sam reaches for a cup and checks whose it is. Imani moves the book clear of a damp plant pot. Somewhere between those ordinary gestures, the afternoon begins. The last page says Next time.'
    ], [end('Keep the book open to another Sunday', ['stillComplete']), end('Finish without choosing a takeaway', ['stillComplete'])]),
    still_table_again: n('The table', 'The end of this visit', [
      'You can revisit a tale, stay in the world, or open the journal. Its optional takeaways offer a small next step: ask what helps, make time for someone if you wish, or find support.',
      'Choosing one is an intention, not proof of impact. Choosing none is valid. Thank you for spending this visit with these fictional people.'
    ], [end('Stay at the table')]),
    still_sam: n('Sam', 'A new story', [
      'Sam has been working on another drawing. It has nothing to do with hearing loss and everything to do with a bird he insists is easier to recognise than the one on the cup.',
      'You ask to see it. He turns it towards you. Knowing what helps a conversation is useful because it lets the conversation become about anything at all.'
    ], [end('Make time for Sam’s drawing')]),
    still_book: n('The sitting room', 'The photograph you sent', [
      'The uneven-cake photograph still sits on the shelf. You remember nearly forgetting to send it. An ordinary small act became something somebody chose to keep.',
      'There is no need to contact a particular person because a game suggests it. Some relationships are difficult or unsafe. Your own next step can be smaller, different, or private.'
    ], [end('Return to the room')]),
    still_record: n('The record sleeve', 'A good evening', [
      'The note says you do not have to earn a good evening by having a good day. The page does not explain away difficult things. It offers a possibility alongside them.',
      'You leave the record where it can be found. Someone can choose it when they want to.'
    ], [end('Leave the choice open')]),
    still_flowers: n('The garden', 'Someone else’s growing', [
      'The seedlings prepared for the swap have gone to other windowsills and gardens. Imani has kept a few, and Ruby has sent another tomato photograph.',
      'The book has become less a collection of facts about people and more a record of things you have done together. There is room to keep adding ordinary things.'
    ], [end('Keep exploring')]),
    still_host: n('Mo', 'A habit at the café', [
      'Mo has kept the written daily menu and the practice of checking changed plans with the group. The quieter table is still available, but nobody assumes it suits every visitor.',
      '“People keep telling us different things,” Mo says. “That’s useful. We can’t improve what we refuse to hear.”'
    ], [end('Return to the café')]),
    still_menu: n('The café', 'The information is here', [
      'Today’s menu is written beside the drinks. You do not have to repeat the earlier task for it to count. A good change can become part of an ordinary routine.',
      'Sam is considering soup again, while reserving the right to surprise everyone.'
    ], [end('Return to the café')]),
    still_street: n('The street', 'Between familiar places', [
      'The route between the garden and café is clear. Sam’s poster is still in the window; people can read the plan before deciding to come inside.',
      'You carry the book through a place you know a little better now. The next gathering is not a reward for having understood everyone. It is another chance to ask.'
    ], [end('Continue to the gathering')]),
    still_cafe: n('The café table', 'One gathering among others', [
      'The café table holds a fresh stack of plant-swap cards. People beyond this story will have their own preferences, problems and reasons to come.',
      'You cannot prepare for every person by memorising these characters. You can keep the habit of asking and make it easier for someone to answer.'
    ], [end('Continue towards the gathering')])
  };

  const journal = {
    hearingPreference: { title: 'Sam’s preferences, here', text: 'Sam asked for a quieter group table, visible faces, one speaker at a time and written details. These are his preferences today, not a rule for every deaf or hard-of-hearing person.' },
    hearingMenu: { title: 'Information before a decision', text: 'A written daily menu let Sam choose his own lunch. The adjustment remained useful after the conversation ended.' },
    hearingSpace: { title: 'Move the gathering, not just the person', text: 'Sam and Mo arranged the group table together. Access to a quiet place is not inclusion if the conversation is left elsewhere.' },
    hearingNotice: { title: 'When the plan changed', text: 'You checked the new time and made one clear written update. A shared plan needs to reach everyone expected to take part.' },
    hearingComplete: { title: 'The café page', text: 'Sam’s mug drawing belongs in the Sunday book because of what he contributed, not because it illustrates his hearing loss. Repetition remained welcome after the room improved.' },
    sightRoute: { title: 'A route Imani made', text: 'Imani described her greenhouse landmarks and asked for useful location information. This is her familiar strategy, not a simulation of blindness.' },
    sightPots: { title: 'Ask before rearranging', text: 'You returned pots to an agreed shelf and kept the route clear. A working space can be predictable without being emptied of useful things.' },
    sightLabels: { title: 'Different ways to read a label', text: 'Imani chose raised markers and her own paired list; the group also prepared readable printed names. Ask what someone uses before choosing a system for them.' },
    sightTransfer: { title: 'The route beyond the garden', text: 'You worked with the café to store a delivery crate away from the public path, instead of shifting the barrier somewhere else.' },
    sightComplete: { title: 'The garden page', text: 'The book holds a route, a shared task and Imani’s actual gardening choices. There is more to know about her than what makes a path accessible.' },
    memoryChoice: { title: 'Nell’s afternoon', text: 'Nell shared her diagnosis and chose how she wanted to spend today. Knowing about a condition does not transfer ownership of the person’s decisions.' },
    memoryRecipe: { title: 'An amended recipe', text: 'You offered one step at a time, checked whether Nell wanted help, and kept stopping as a valid option. A useful support today may need changing another day.' },
    memoryRoom: { title: 'A calmer kitchen, by agreement', text: 'Nell chose less competing sound and a clearer worktop. The change reduced one demand; it did not promise to remove every difficulty.' },
    memoryInvitation: { title: 'Nell’s invitation', text: 'You answered the question Nell asked and wrote the invitation together, where she wanted it. Repetition was not turned into a test.' },
    memoryComplete: { title: 'Both versions belong', text: 'The book kept the original recipe and Nell’s chosen adaptation. A changed afternoon can still belong to the people sharing it.' },
    griefLetter: { title: 'An offer without a reply due', text: 'A fictional card offered a meal, an errand or company, with room to decline. Keeping an offer is not a commitment to accept it.' },
    griefMemory: { title: 'A page for another day', text: 'You marked the recipe without having to bake. Remembered activities can remain available without becoming obligations.' },
    stillInvitation: { title: 'An invitation with room for choice', text: 'A clear invitation helps people decide and ask what they need. It does not require attendance, a contribution or an explanation.' },
    stillArrangement: { title: 'Ask again', text: 'Sam and Imani agreed the arrangement together and left it open to change. Familiarity is useful; it does not replace checking.' },
    stillMoment: { title: 'An ordinary page', text: 'There was room for a shared moment or a page left blank. Appreciation is an invitation, not a feeling the game can demand.' },
    stillComplete: { title: 'Next time', text: 'The Sunday book stays open. You can choose a small next step, find support, revisit a tale, or finish without making a promise.' }
  };
  window.SHCampaign = { chapters, nodes, journal };
}());
