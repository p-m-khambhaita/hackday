/* Original fictional dialogue for the first playable Sunday. No personal data. */
(function () {
  'use strict';

  const nodes = {
    nell_intro: {
      speaker: 'Nell',
      title: 'You made it',
      body: [
        '“Come in. You can tell me about the journey in a minute. First: does that cake look deliberately rustic, or have I invented a new geological feature?” Nell moves a tea towel off a chair for you.',
        'She has invited Sam and Imani over for Sunday tea. The cake needs finishing, the mugs need setting out, and Imani is choosing something from the garden for the table.',
        '“No hurry. The point is having everyone here.”'
      ],
      choices: [
        { text: 'Ask about the cake', next: 'nell_memory', effects: ['metNell'] },
        { text: 'Ask how Ruby is', next: 'nell_ruby', effects: ['metNell'] },
        { text: 'Get to know the house', close: true, effects: ['metNell'] }
      ]
    },
    nell_memory: {
      speaker: 'Nell',
      title: 'A recipe with amendments',
      body: [
        '“Orange cake. The recipe says lemon, but the recipe wasn’t the one who went shopping.” Nell smiles. “Ruby calls it Sunday cake. Apparently a cake made on Tuesday is an administrative error.”',
        'A card beside the tin has several crossed-out measurements. “I used to make my pupils show their working. I suppose I should keep mine.”'
      ],
      choices: [
        { text: 'Offer to finish the cake together', next: 'cake_intro' },
        { text: 'Ask about Ruby', next: 'nell_ruby' },
        { text: 'Look around', close: true }
      ]
    },
    nell_ruby: {
      speaker: 'Nell',
      title: 'The chief cake inspector',
      body: [
        '“Ruby sent a drawing. It’s either me in the garden or a very distinguished sunflower. I’ve decided it’s both.”',
        'Nell shows you the little note on the back: Save me the corner piece. “A round cake,” she says. “I admire her ambition.”'
      ],
      choices: [
        { text: 'Help with Sunday tea', close: true },
        { text: 'Ask about Nell’s recipe', next: 'nell_memory' }
      ]
    },
    nell_again: {
      speaker: 'Nell',
      title: 'A seat in the sun',
      body: [
        '“When we sit down, I’d like the chair by the window. I can see who’s arriving and pretend I haven’t been waiting for them.”',
        'She makes room on the worktop. “Do have a wander. Sam’s here somewhere, and Imani knows the garden better than I do.”'
      ],
      choices: [
        { text: 'Ask about Ruby', next: 'nell_ruby' },
        { text: 'Keep exploring', close: true }
      ]
    },
    cake_intro: {
      speaker: 'Nell',
      title: 'Sunday cake',
      body: [
        'The orange cake has cooled. Nell has already made the icing. All that remains is to spread it and carry the cake to the table.',
        '“I can do the icing, or you can. One of us ought to supervise, though. It sounds more impressive.”'
      ],
      choices: [
        { text: 'Spread the icing while Nell supervises', next: 'cake_help' },
        { text: 'Hold the plate while Nell adds the icing', next: 'cake_help' },
        { text: 'Ask where the recipe came from', next: 'cake_story' }
      ]
    },
    cake_story: {
      speaker: 'Nell',
      title: 'The useful sort of recipe',
      body: [
        '“A neighbour gave it to me years ago. I asked how many people it served and she said, ‘Depends who arrives.’ That’s the useful sort of recipe.”',
        'Nell taps the margin, where she has written: Put the kettle on first. “That part isn’t technically baking advice.”'
      ],
      choices: [
        { text: 'Finish the cake together', next: 'cake_help' },
        { text: 'Leave it for a moment', close: true }
      ]
    },
    cake_help: {
      speaker: 'Nell',
      title: 'Ready to share',
      body: [
        'You turn the plate between you, spreading the icing right to the edges. Nell nudges a little more towards one bare patch.',
        '“There. A geological feature with snow.” Together, you put the cake on the table. She leaves the spatula beside the bowl. “The supervisor gets that.”'
      ],
      choices: [
        { text: 'Set the cake on the table', close: true, effects: ['cake'] }
      ]
    },
    cake_again: {
      speaker: 'Nell',
      title: 'An excellent amount of icing',
      body: [
        'The finished cake waits on its plate. A little icing has settled over the edge.',
        '“Looks like something people made together,” Nell says. “My favourite kind.”'
      ],
      choices: [
        { text: 'Leave the cake ready for tea', close: true },
        { text: 'Read the recipe again', next: 'cake_story' }
      ]
    },
    mugs_intro: {
      speaker: 'Nell',
      title: 'The blue mug',
      body: [
        'The cupboard contains a mismatched collection: blue glaze, yellow stripes, one enormous cup with a tiny painted bird.',
        '“The blue one for me, please. It fits my hand. The others can choose their own when they sit down.”'
      ],
      choices: [
        { text: 'Set Nell’s blue mug by the window', next: 'mugs_choice' },
        { text: 'Ask about the bird cup', next: 'mugs_story' }
      ]
    },
    mugs_story: {
      speaker: 'Nell',
      title: 'Not to scale',
      body: [
        '“Sam painted the bird. He says it’s a robin. I say it’s a potato with professional aspirations.”',
        'She turns the cup so you can see the signature underneath. “Don’t tell him I like it. We’ve a reputation for disagreeing to maintain.”'
      ],
      choices: [
        { text: 'Put out a choice of mugs', next: 'mugs_choice' },
        { text: 'Close the cupboard for now', close: true }
      ]
    },
    mugs_choice: {
      speaker: 'Nell',
      title: 'Room at the table',
      body: [
        'You put Nell’s blue mug by the window and bring out enough cups for everyone to choose. There is space between the places for plates and comfortable conversation.',
        '“Thank you,” Nell says. “I do like having people round. Even the ones who criticise my cutlery.”'
      ],
      choices: [
        { text: 'Leave the mugs ready', close: true, effects: ['mugs'] }
      ]
    },
    mugs_again: {
      speaker: 'Nell',
      title: 'A familiar place',
      body: [
        'The blue mug is waiting by Nell’s window seat. The others stand together, ready to be chosen.',
        'It is a small arrangement. Already, the room feels as though people are expected.'
      ],
      choices: [
        { text: 'Continue exploring', close: true },
        { text: 'Ask about the bird cup', next: 'mugs_story' }
      ]
    },
    radio_intro: {
      speaker: 'The kitchen',
      title: 'Another voice in the room',
      body: [
        'A little radio sits beside the recipe cards. In this scene, its music and a presenter’s voice overlap with the kitchen conversation.',
        'You can leave it for now or turn it down. The game’s sound setting is separate; this change affects the story even if you are playing silently.'
      ],
      choices: [
        { text: 'Ask Nell about turning the radio down', next: 'radio_quiet' },
        { text: 'Leave the radio for now', next: 'radio_keep' }
      ]
    },
    radio_quiet: {
      speaker: 'Nell',
      title: 'Space for conversation',
      body: [
        '“Of course. I had it on while I was waiting. I’d rather hear you lot.”',
        'You lower the radio. The room still has its ordinary sounds, but the presenter is no longer another person trying to join in.'
      ],
      choices: [
        { text: 'Leave the radio low', close: true, effects: ['quiet'] }
      ]
    },
    radio_keep: {
      speaker: 'The kitchen',
      title: 'For the moment',
      body: [
        'You leave the dial where it is. You can come back to it, or ask people what would make the gathering comfortable for them.'
      ],
      choices: [
        { text: 'Continue exploring', close: true },
        { text: 'Ask Nell about turning it down', next: 'radio_quiet' }
      ]
    },
    radio_again: {
      speaker: 'The kitchen',
      title: 'A quieter corner',
      body: [
        'The radio is low. One less sound competes with the conversation.',
        'A quieter room can help some people in some situations. Sam can tell you what helps him today.'
      ],
      choices: [
        { text: 'Continue exploring', close: true }
      ]
    },
    imani_intro: {
      speaker: 'Imani',
      title: 'The garden has a plan',
      body: [
        '“If Nell asks, these are carefully arranged beds. If you ask, I put the mint where it can’t take over the neighbourhood.” Imani brushes a leaf between her fingers.',
        'She is choosing stems for the table. “I’m blind. This is a familiar garden for me. People sometimes see me feeling a plant and assume I’m lost. Usually I’m judging it.”'
      ],
      choices: [
        { text: 'Ask Imani to show you her garden', next: 'imani_route', effects: ['metImani'] },
        { text: 'Ask if she would like help with anything', next: 'imani_help', effects: ['metImani'] },
        { text: 'Offer to choose all the flowers for her', next: 'imani_takeover', effects: ['metImani'] }
      ]
    },
    imani_route: {
      speaker: 'Imani',
      title: 'The familiar way',
      body: [
        '“The path edge takes me to the bench. The pots stay in their places, and the labels have raised markings I chose. Different people use different things. This arrangement works for me.”',
        'She shows you a rosemary sprig and invites you to notice its scent. “Your turn. Could you find the pot beside the bench? Directions like ‘over there’ don’t give me much to work with.”'
      ],
      choices: [
        { text: 'Describe the pot beside the bench', next: 'flowers_intro' },
        { text: 'Ask what would help with the tea preparations', next: 'imani_help' },
        { text: 'Thank Imani and explore', close: true }
      ]
    },
    imani_help: {
      speaker: 'Imani',
      title: 'A shared job',
      body: [
        '“You could carry the vase once we’ve chosen the stems. I’m happy selecting them.”',
        'She checks the space beside her. “And tell me if you move anything. Knowing the layout is useful until someone thoughtfully redesigns it without mentioning it.”'
      ],
      choices: [
        { text: 'Choose stems together', next: 'flowers_intro' },
        { text: 'Ask about the garden’s layout', next: 'imani_route' },
        { text: 'Come back in a moment', close: true }
      ]
    },
    imani_takeover: {
      speaker: 'Imani',
      title: 'Let me do this part',
      body: [
        '“Thanks, but I’d like to choose them. I’ve been growing these all summer.” Imani keeps her hand on the pot she was examining.',
        '“You’re very welcome to join me. Ask what job needs doing; it saves us both some guesswork.”'
      ],
      choices: [
        { text: 'Ask what she would like you to do', next: 'imani_help' },
        { text: 'Ask her to show you the plants', next: 'imani_route' }
      ]
    },
    imani_again: {
      speaker: 'Imani',
      title: 'Room to grow',
      body: [
        '“Next year, runner beans. Nell says we don’t need that many. Nell has never understood the value of a spare bean.”',
        'Imani settles onto the bench for a moment. “A garden is mostly having ideas and finding out what the plants think of them.”'
      ],
      choices: [
        { text: 'Ask about her garden route', next: 'imani_route' },
        { text: 'Look at the flowers for the table', next: 'flowers_intro' },
        { text: 'Let the conversation rest', close: true }
      ]
    },
    flowers_intro: {
      speaker: 'Imani',
      title: 'Something for the middle',
      body: [
        'There is an empty vase beside the bench. Imani has chosen a few stems and a sprig of rosemary.',
        '“A low arrangement,” she says. “I like flowers. I also like being able to have a conversation across a table without a shrub intervening.”'
      ],
      choices: [
        { text: 'Hold the vase while Imani arranges the stems', next: 'flowers_choose', effects: ['metImani'] },
        { text: 'Ask where to leave the gardening things', next: 'flowers_clear', effects: ['metImani'] }
      ]
    },
    flowers_choose: {
      speaker: 'Imani',
      title: 'A little of the garden',
      body: [
        'Imani turns the vase as she places the stems. You steady it, then describe the colours when she asks.',
        '“Good. A little unruly. Nell will approve.” She asks you to carry it to the table while she puts the tools away in their usual place.'
      ],
      choices: [
        { text: 'Carry the arrangement to the table', close: true, effects: ['flowers'] },
        { text: 'Ask where things belong before you go', next: 'flowers_clear' }
      ]
    },
    flowers_clear: {
      speaker: 'Imani',
      title: 'Where we expect to find things',
      body: [
        '“The tools go in the box under the bench. Leave the path clear, please. I know it well, but I don’t know where someone’s decided to abandon a watering can.”',
        'You return the tools together. Imani checks the finished arrangement. “That’s ready. Would you take it in?”'
      ],
      choices: [
        { text: 'Take the vase to the table', close: true, effects: ['flowers'] }
      ]
    },
    flowers_again: {
      speaker: 'The garden',
      title: 'A place for everything',
      body: [
        'The arrangement is ready for tea. The tools are back under the bench, and the path is clear.',
        'You know a little more about this garden now: the plants Imani likes, the system she uses, and the pleasure she takes in both.'
      ],
      choices: [
        { text: 'Continue exploring', close: true }
      ]
    },
    bench: {
      speaker: 'The garden',
      title: 'A moment outside',
      body: [
        'The bench has a patch of afternoon sun. From here you can see the kitchen window and the marks left by plant pots on the paving.',
        'There is room to sit. Nobody is waiting for you to finish a task.'
      ],
      choices: [
        { text: 'Sit for a moment', next: 'bench_detail' },
        { text: 'Keep exploring', close: true }
      ]
    },
    bench_detail: {
      speaker: 'The garden',
      title: 'Nothing to finish',
      body: [
        'You sit on the warm wood. Through the kitchen window, Nell lifts the cake plate to inspect it from another angle.',
        'A small bird lands on the fence and leaves again. For a moment, the afternoon asks very little of you.'
      ],
      choices: [
        { text: 'Return to the garden when ready', close: true, effects: ['benchRest'] }
      ]
    },
    photo: {
      speaker: 'The sitting room',
      title: 'The almost perfect photograph',
      body: [
        'A photograph on the shelf shows Nell, Imani and Sam beside a spectacularly uneven cake. Nell is laughing. Sam appears to be explaining something. Imani is already holding a slice.',
        'On the back, Nell has written: It tasted fine.'
      ],
      choices: [
        { text: 'Read the note tucked behind the frame', next: 'photo_story' },
        { text: 'Leave the photograph on the shelf', close: true, effects: ['photoFound'] }
      ]
    },
    photo_story: {
      speaker: 'A note from Nell',
      title: 'For the record',
      body: [
        '“Sam says the table was uneven. The table would like to point out that it has successfully supported many other cakes.”',
        'Underneath, in another hand: “Imani says stop discussing it and pass a plate.”'
      ],
      choices: [
        { text: 'Put the note back with the photograph', close: true, effects: ['photoFound'] }
      ]
    },
    record: {
      speaker: 'The sitting room',
      title: 'A well-loved record',
      body: [
        'A record sleeve leans against the bookshelf. Its corners are worn soft. Nell has written Kitchen dancing on a paper label.',
        'Inside is a short note about why she kept it.'
      ],
      choices: [
        { text: 'Read Nell’s note', next: 'record_story' },
        { text: 'Leave it where it is', close: true }
      ]
    },
    record_story: {
      speaker: 'Nell’s note',
      title: 'Two left feet are still feet',
      body: [
        '“I bought this because someone said they couldn’t dance. Neither could I. We made quite an evening of proving it.”',
        'A second line, added later: “Ruby says my dancing hasn’t improved. But she joins in.”'
      ],
      choices: [
        { text: 'Put the sleeve back carefully', close: true, effects: ['recordFound'] }
      ]
    },
    sam_intro: {
      speaker: 'Sam',
      title: 'Everyone gets the joke',
      body: [
        'Sam has brought a tin of biscuits “in case the cake needs moral support”. While you talk, Nell calls across: “Ruby says my round cake has no corner pieces. I’ve told her to submit a formal complaint to geometry.”',
        'You laugh. Sam looks between you. “I missed that. What did she say?”',
        'The conversation has moved quickly, with voices coming from different directions. The complete words remain here for you; Sam is telling you what he missed.'
      ],
      choices: [
        { text: 'Face Sam and repeat the joke', next: 'sam_repeat', effects: ['metSam'] },
        { text: 'Ask Sam what would help', next: 'sam_preference', effects: ['metSam'] },
        { text: 'Suggest a quieter spot', next: 'sam_quiet', effects: ['metSam'] },
        { text: 'Say, “It doesn’t matter, just a joke”', next: 'sam_dismiss', effects: ['metSam'] }
      ]
    },
    sam_repeat: {
      speaker: 'Sam',
      title: 'The missing part',
      body: [
        'You turn towards Sam and repeat Nell’s words at a natural pace. “A formal complaint to geometry?” he asks. “Excellent. I have a longstanding grievance with fractions.”',
        '“Thanks. Seeing your face helps me, and so does one person speaking at a time. I’ve got hearing loss. I’ll tell you if I miss something.”'
      ],
      choices: [
        { text: 'Give Sam space to add something', next: 'sam_joke' },
        { text: 'Ask whether a different spot would help too', next: 'sam_quiet' }
      ]
    },
    sam_preference: {
      speaker: 'Sam',
      title: 'Ask the person who knows',
      body: [
        '“Could you face me and say it again? Your usual voice is fine. I find overlapping voices difficult, so it helps if we take turns.”',
        'Sam moves his chair a little. “That’s what works for me today. Someone else might want something different. Asking is a good start.”'
      ],
      choices: [
        { text: 'Face Sam and repeat the joke', next: 'sam_repeat' },
        { text: 'Ask about moving somewhere quieter', next: 'sam_quiet' }
      ]
    },
    sam_quiet: {
      speaker: 'Sam',
      title: 'A little less competition',
      body: [
        '“The window end would be good. Let’s bring the conversation with us, though. I don’t want to be parked somewhere quiet on my own.”',
        'You gather where it is easier to face one another, with the radio low. Sam settles in. “Right. What was the joke?”'
      ],
      choices: [
        { text: 'Repeat Nell’s joke with everyone together', next: 'sam_repeat', effects: ['quiet'] }
      ]
    },
    sam_dismiss: {
      speaker: 'Sam',
      title: 'I’d still like to hear it',
      body: [
        '“It matters to me,” Sam says. “You all enjoyed it. I’d like to be part of that.”',
        'He leaves you a moment to answer. The conversation can still be picked up.'
      ],
      choices: [
        { text: 'Say sorry and offer to repeat it', next: 'sam_repair' },
        { text: 'Ask how to make the conversation easier', next: 'sam_preference' },
        { text: 'Pause and come back to Sam', close: true }
      ]
    },
    sam_repair: {
      speaker: 'Sam',
      title: 'Pick it up again',
      body: [
        '“Thanks. You don’t need a grand apology. Just include me.” Sam turns towards you.',
        '“Could you face me and say it again? One person at a time helps.”'
      ],
      choices: [
        { text: 'Face Sam and repeat the joke', next: 'sam_repeat' },
        { text: 'Suggest moving the whole conversation', next: 'sam_quiet' }
      ]
    },
    sam_joke: {
      speaker: 'Sam',
      title: 'A contribution of his own',
      body: [
        '“Speaking of complaints: I bought a book about anti-gravity. Impossible to put down.” Sam waits. Nell groans with the ease of long practice.',
        '“You invited me,” he reminds her. “And I brought biscuits.”',
        'He puts the tin beside the cake. Everyone has heard the joke. Its quality remains a separate question.'
      ],
      choices: [
        { text: 'Make room for Sam’s biscuits', close: true, effects: ['samIncluded'] }
      ]
    },
    sam_again: {
      speaker: 'Sam',
      title: 'More where that came from',
      body: [
        '“I have three more jokes,” Sam says. “Nell has negotiated that I only tell two.”',
        'He checks the table. “Save me somewhere I can see everyone. I’d like to keep up with the conversation, including any criticism of my material.”'
      ],
      choices: [
        { text: 'Keep exploring', close: true },
        { text: 'Ask about his communication preferences', next: 'sam_preference' }
      ]
    },
    table_not_ready: {
      speaker: 'Nell',
      title: 'Before we sit down',
      body: [
        '“A few things still to do. Cake, mugs, something from the garden—and make sure Sam’s caught up with the conversation.”',
        'You can check the Sunday preparations beside the room. Everything can be reached by walking or by choosing it from the room list.'
      ],
      choices: [
        { text: 'Return to the preparations', close: true }
      ]
    },
    table_ready: {
      speaker: 'Nell',
      title: 'A place at the table',
      body: [
        'Nell takes the window seat with her blue mug. Imani places the vase a little to one side so everyone has room. Sam opens his biscuit tin and describes its contents with unnecessary ceremony.',
        'You pass the cake. Conversation moves around the table, with room to repeat something or finish a thought. Not every sentence is important. Being part of it is.',
        '“There,” Nell says. “That’s what I wanted.”'
      ],
      choices: [
        { text: 'Sit down for Sunday tea', close: true, effects: ['teaReady'] }
      ]
    },
    transfer_intro: {
      speaker: 'Sam',
      title: 'Next time',
      body: [
        'After tea, people drift into the sitting room. From the doorway, Nell suggests meeting again next Sunday. Imani begins describing what she could bring while Nell adds a time.',
        'Sam is putting the biscuit tin away. “What did we decide?”'
      ],
      choices: [
        { text: 'Face Sam and go over the plan together', next: 'transfer_repeat' },
        { text: 'Ask how Sam would like the details shared', next: 'transfer_ask' },
        { text: 'Say you can tell him when the day comes', next: 'transfer_rush' }
      ]
    },
    transfer_repeat: {
      speaker: 'Sam',
      title: 'Part of the plan',
      body: [
        'You turn towards Sam and ask everyone to take a moment. Nell repeats the invitation: next Sunday, at three.',
        '“Three works for me,” Sam says. “I can bring something. I’d have been disappointed to miss the chance to make another cake.”'
      ],
      choices: [
        { text: 'Check everyone has the details they need', next: 'transfer_done' },
        { text: 'Ask if Sam would also like the details written down', next: 'transfer_ask' }
      ]
    },
    transfer_ask: {
      speaker: 'Sam',
      title: 'An invitation you can keep',
      body: [
        '“Say it again now, please. And a written reminder would be useful.” Nell finds a card, repeats the plan and writes: Sunday, three o’clock. Cake welcome.',
        '“There,” Sam says. “Now I can contribute to the planning as well as turn up.”'
      ],
      choices: [
        { text: 'Make sure everyone can add to the plan', next: 'transfer_done' }
      ]
    },
    transfer_rush: {
      speaker: 'Sam',
      title: 'Include me now',
      body: [
        '“I’d like to know now,” Sam says. “I might have plans too. And I have a very important opinion about what cake to bring.”',
        'Nell puts down the empty plates. There is time to sort out the invitation together.'
      ],
      choices: [
        { text: 'Say sorry and make time to go over it', next: 'transfer_repair' },
        { text: 'Ask how he would like the details shared', next: 'transfer_ask' }
      ]
    },
    transfer_repair: {
      speaker: 'Sam',
      title: 'There’s still time',
      body: [
        '“Thanks. Let’s work it out together.” Sam turns back towards the group.',
        'You ask Nell to repeat her suggestion while everyone has a chance to respond.'
      ],
      choices: [
        { text: 'Go through the plan with Sam', next: 'transfer_repeat' }
      ]
    },
    transfer_done: {
      speaker: 'Imani',
      title: 'Something to look forward to',
      body: [
        '“I’ll bring something from the garden,” Imani says. “Possibly a vegetable. Everyone needs a little suspense.”',
        'Sam considers a savoury cake. Nell begins a diplomatic objection. You have barely finished one Sunday, and the next already has a shape.'
      ],
      choices: [
        { text: 'Keep the invitation for next Sunday', close: true, effects: ['transferDone'] }
      ]
    },
    transfer_again: {
      speaker: 'Sam',
      title: 'Same time, next Sunday',
      body: [
        '“Next Sunday, three o’clock. Cake welcome.” Sam checks the invitation. “An admirably concise document.”',
        'He puts on his coat. “It’s been a good afternoon.”'
      ],
      choices: [
        { text: 'Spend a little longer here', close: true }
      ]
    },
    grief_intro: {
      speaker: 'A later Sunday',
      title: 'The familiar kitchen',
      body: [
        'Time has passed. Nell has died. You have come back to the house with Sam and Imani. This is a separate glimpse of a later chapter; it does not tell you how you should feel.',
        'The blue mug is in the cupboard. Someone has put fresh stems in the vase. The window still catches the afternoon sun.',
        'You can spend time with an object, find some company, sit outside, or leave this scene whenever you want.'
      ],
      choices: [
        { text: 'Look at Nell’s blue mug', next: 'grief_mug' },
        { text: 'Talk with Sam', next: 'grief_sam' },
        { text: 'Sit on the garden bench', next: 'grief_bench' },
        { text: 'Finish this glimpse', next: 'grief_end' }
      ]
    },
    grief_mug: {
      speaker: 'The kitchen',
      title: 'The blue mug, again',
      body: [
        'You remember Nell asking for this mug because it fitted her hand. The glaze is smooth where she held it.',
        'You can put it on the table or leave it in the cupboard. Either choice can be changed another day. You do not need to make the object mean anything more than it does to you now.'
      ],
      choices: [
        { text: 'Put the mug on the table', next: 'grief_mug_out', effects: ['griefMugOut'] },
        { text: 'Leave the mug in the cupboard', next: 'grief_mug_away', effects: ['griefMugAway'] },
        { text: 'Step away without deciding', next: 'grief_intro' }
      ]
    },
    grief_mug_out: {
      speaker: 'The kitchen',
      title: 'On the table',
      body: [
        'You put the mug by the window. It is an ordinary cup, in a familiar place.',
        'Sam notices and asks whether you would like some tea. He waits for your answer.'
      ],
      choices: [
        { text: 'Have some company', next: 'grief_company', effects: ['griefCompany'] },
        { text: 'Take a quiet moment outside', next: 'grief_quiet', effects: ['griefQuiet'] },
        { text: 'Finish this glimpse', next: 'grief_end' }
      ]
    },
    grief_mug_away: {
      speaker: 'The kitchen',
      title: 'In the cupboard',
      body: [
        'You leave the mug on its shelf and close the cupboard. It can stay there today.',
        'From the next room, Sam asks whether you would like some tea. You can join him, take a quiet moment, or leave.'
      ],
      choices: [
        { text: 'Join Sam', next: 'grief_company', effects: ['griefCompany'] },
        { text: 'Take a quiet moment outside', next: 'grief_quiet', effects: ['griefQuiet'] },
        { text: 'Finish this glimpse', next: 'grief_end' }
      ]
    },
    grief_bench: {
      speaker: 'The garden',
      title: 'The garden is still growing',
      body: [
        'The bench is in its old place. The garden has changed a little: new shoots, a pot moved with Imani’s agreement, something waiting to be planted.',
        'You can sit alone or ask someone to join you. You do not have to talk about Nell.'
      ],
      choices: [
        { text: 'Sit quietly on your own', next: 'grief_quiet', effects: ['griefQuiet'] },
        { text: 'Ask Sam to sit with you', next: 'grief_company', effects: ['griefCompany'] },
        { text: 'Return to the kitchen', next: 'grief_intro' }
      ]
    },
    grief_quiet: {
      speaker: 'The garden',
      title: 'A little space',
      body: [
        'You let the others know you would like a little time to yourself. Sam leaves the door open so you can find him when you want to.',
        'The bench supports your weight. There is no question to answer and no feeling you need to reach. You can stay with this moment until you choose to move on.'
      ],
      choices: [
        { text: 'Find company now', next: 'grief_company', effects: ['griefCompany'] },
        { text: 'Return to the kitchen', next: 'grief_intro' },
        { text: 'Finish this glimpse', next: 'grief_end' }
      ]
    },
    grief_sam: {
      speaker: 'Sam',
      title: 'Tea, company, or quiet',
      body: [
        '“I brought the bird cup,” Sam says. “She always said it looked like a potato. I’m beginning to think she had a point.”',
        'He holds it for a moment. “Would you like some company? We can talk about her, or about something else. I could make tea. Or leave you some space.”'
      ],
      choices: [
        { text: 'Ask Sam to stay', next: 'grief_company', effects: ['griefCompany'] },
        { text: 'Ask for a little quiet', next: 'grief_quiet', effects: ['griefQuiet'] },
        { text: 'Say you would like to leave for now', next: 'grief_end' }
      ]
    },
    grief_company: {
      speaker: 'Sam',
      title: 'Someone beside you',
      body: [
        'Sam sits with you. For a while, neither of you says anything.',
        'Then he tells you about the first cake he brought here: “Nell said it had structural ambition.” He smiles, and then looks down at his hands. You let the pause remain.',
        'You can share the memory, talk about something ordinary, or just have someone nearby.'
      ],
      choices: [
        { text: 'Stay together for this moment', next: 'grief_end' },
        { text: 'Take some quiet time now', next: 'grief_quiet', effects: ['griefQuiet'] },
        { text: 'Look around the kitchen', next: 'grief_intro' }
      ]
    },
    grief_end: {
      speaker: 'Still here',
      title: 'Take what you need',
      body: [
        'This glimpse ends here. There is no right choice of mug, company or silence, and no task to complete your grief.',
        'Your journal offers a small act of connection, something to make a gathering more accessible, and links to grief support. You can choose something, return to the first Sunday, or simply stop for now.'
      ],
      choices: [
        { text: 'Finish the optional grief glimpse', close: true, effects: ['griefComplete'] }
      ]
    }
  };

  const journal = {
    metNell: { title: 'Nell', text: 'Retired teacher, cake experimenter, Ruby’s grandmother. Likes the window seat, her blue mug and having everyone round.' },
    metImani: { title: 'Imani', text: 'Gardener with firm opinions about mint and spare beans. She knows her garden and chooses how she would like help.' },
    metSam: { title: 'Sam', text: 'Painter of a disputed robin, biscuit provider and enthusiastic teller of terrible jokes. He wants to contribute to the conversation.' },
    cake: { title: 'Something made together', text: 'You and Nell finished her orange cake. Sharing a task can leave room for both people’s choices and contributions.' },
    mugs: { title: 'A familiar preference', text: 'Nell’s blue mug fits her hand. You put it by the window and left a choice of mugs for everyone else.' },
    flowers: { title: 'Ask before helping', text: 'Imani chose the stems and you helped with the vase. Her familiar layout works best when things stay where she expects and changes are agreed.' },
    quiet: { title: 'Space for conversation', text: 'You reduced competing noise in the story. Ask what helps the people present; a quieter place should still include them in the group.' },
    samIncluded: { title: 'Everyone gets the joke', text: 'Sam asked for repetition. Facing him and taking turns helped him today. Preferences vary: ask, listen and check instead of assuming.' },
    benchRest: { title: 'A moment outside', text: 'You sat in the garden without needing to finish anything. An ordinary afternoon can have room for a pause.' },
    photoFound: { title: 'It tasted fine', text: 'An uneven cake, a disputed explanation and Imani already holding a slice. The photograph keeps a shared afternoon, imperfections included.' },
    recordFound: { title: 'Kitchen dancing', text: 'Nell kept a record because it reminded her of dancing badly with someone. Ruby still joins in.' },
    teaReady: { title: 'A place at the table', text: 'Cake, flowers, familiar mugs and room to join in. Everyone brought something to this Sunday.' },
    transferDone: { title: 'Include people in the planning', text: 'The next invitation was shared while everyone could respond. Making time to go over the details let Sam contribute to the plan.' },
    griefMugOut: { title: 'The mug on the table', text: 'In the later glimpse, you chose to put Nell’s mug out. A remembered object can have a place today without deciding what happens tomorrow.' },
    griefMugAway: { title: 'The mug in the cupboard', text: 'In the later glimpse, you chose to leave Nell’s mug on its shelf. Keeping it there is also a valid choice.' },
    griefCompany: { title: 'A little company', text: 'You chose some company in the later glimpse. Support can be a shared memory, an ordinary conversation or simply sitting together.' },
    griefQuiet: { title: 'A little quiet', text: 'You chose some space in the later glimpse. You can ask for quiet and change your mind when you want company.' },
    griefComplete: { title: 'Room for your own response', text: 'The later glimpse offered choices, not stages or a score. Support is available in the plan whenever you want it.' }
  };

  window.SHStory = { nodes, journal };
}());
