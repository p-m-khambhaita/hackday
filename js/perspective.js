/* Optional, player-paced fictional moments. No sensory filters, timers or scores. */
(function () {
  'use strict';
  const scenes = {
    first: {
      person: 'Nell', place: 'The kitchen · earlier on the first Sunday', art: 'kitchen', title: 'The recipe knows the way',
      goal: 'Earlier that afternoon: make a start on your orange cake, and leave something useful for Ruby’s Sunday book.',
      scope: 'Nell enjoys baking and knows this kitchen. Today, finding her place after an interruption takes a little more work. This fictional moment explores that particular experience, not what everyone with dementia experiences.',
      props: [
        ['recipe', 'The recipe', 'A familiar handwritten page. The current step is not marked.', 'paper'],
        ['ingredients', 'On the worktop', 'Butter, sugar and an orange; the mixing bowl is waiting.', 'bowl'],
        ['place', 'Your place', 'A radio is on nearby. Your family is arriving.', 'radio'],
        ['book', 'For Ruby', 'One blank page in the Sunday book.', 'book']
      ],
      stages: [
        { title: 'Find your place', text: 'I have made this cake for years. The recipe is familiar; I want something to keep my place while I work.', actions: [
          ['Lay the recipe open beside the bowl', { recipe: 'The open recipe sits beside the bowl: “Start with butter and sugar.”' }, 'The next step is where I need it. Knowing the recipe and using a reminder can both be true.'],
          ['Mark the first step with a recipe clip', { recipe: 'A clip marks “Start with butter and sugar.” The rest of the recipe remains visible.' }, 'The clip keeps my place for me. I can move it when I am ready.']
        ] },
        { title: 'Gather what you need', text: 'The butter is here, but the scales are behind another bowl. I can arrange the worktop or share this part of the job.', actions: [
          ['Put the scales and ingredients within reach', { ingredients: 'The scales, butter and sugar are together beside the mixing bowl.' }, 'A little space on the worktop makes the task easier to follow.'],
          ['Ask my child to measure while I prepare the bowl', { ingredients: 'Measured butter and sugar are ready. You have prepared the bowl.' }, 'We have two jobs, not one person taking over. This is still my cake.']
        ] },
        { title: 'An interruption', text: 'Someone asks about tea while I am setting out the sugar. I lose track of what I was about to do. My recipe and ingredients stay where I put them.', actions: [
          ['Check my marked step before carrying on', { recipe: 'Your place is confirmed: butter and sugar are ready to mix.', place: 'The tea question can wait; the next step is in view.' }, 'I do not have to guess or prove I remember. The reminder is doing its job.'],
          ['Ask for the tea question to wait', { place: 'Your child takes care of the tea. The worktop is quiet for a moment.' }, 'I wanted room to finish one thing. Asking for it is a choice I can make.']
        ] },
        { title: 'Make it together', text: 'The ingredients are ready. I want to stay involved, and there is more than one way to share the work.', actions: [
          ['Mix the butter and sugar myself', { ingredients: 'Butter and sugar are mixed in the bowl. The orange is beside it.' }, 'There. A familiar movement, and a beginning I made myself.'],
          ['Hold the bowl while my child mixes', { ingredients: 'You steady the bowl while your child mixes the butter and sugar.' }, 'A shared task still belongs to both of us. I can choose which part I do.']
        ] },
        { title: 'Leave a useful trace', text: 'We are ready for the next part. Ruby’s page could keep a practical detail or something of my own.', actions: [
          ['Add the marked recipe to Ruby’s page', { book: 'Ruby’s page holds the recipe with a movable step marker.' }, 'A useful recipe can include how we make it easier to use.'],
          ['Add my note: “Orange, as requested years ago”', { book: 'Ruby’s page reads: “Orange, as your parent requested years ago. Love, Nell.”' }, 'And that is my contribution. There is more to me than a moment when I lose my place.']
        ] }
      ],
      reflection: 'A familiar skill, an interruption, and a useful cue existed together. You chose how Nell worked; you did not test her memory or complete a simulation of dementia.'
    },
    memory: {
      person: 'Nell', place: 'The kitchen · six months later', art: 'kitchen', title: 'One thing in front of me',
      goal: 'Choose what to do in the kitchen today, with room to ask for help or stop.',
      scope: 'Nell’s needs have changed over time. In this fictional afternoon she finds several instructions and interruptions difficult to hold together. Her preferences, experience and right to decide remain her own.',
      props: [
        ['task', 'Today’s task', 'A recipe and a finished plain cake are on the table. Nothing has been decided for you.', 'paper'],
        ['work', 'Your work space', 'Several bowls and instructions are out at once.', 'bowl'],
        ['room', 'Around you', 'A radio is on. Your child is asking about the recipe.', 'radio'],
        ['choice', 'Your say', 'You can choose a task, ask for help, or leave it for another day.', 'book']
      ],
      stages: [
        { title: 'Choose today’s task', text: 'There are too many things on the table. Before we start, I want to choose what today is for.', actions: [
          ['Prepare one small bowl of orange icing', { task: 'Your chosen task: prepare a small bowl of orange icing.' }, 'A smaller task can be a real task. I have chosen where to begin.'],
          ['Choose how the finished cake will look', { task: 'Your chosen task: choose the decoration for the finished cake.' }, 'I do not need to bake from the beginning to have a say in what we make.']
        ] },
        { title: 'Make room to think', text: 'The radio and a second question arrive together. I am not ready for another instruction yet.', actions: [
          ['Ask for the radio to be turned off', { room: 'The radio is off. One conversation remains.' }, 'There is less competing for my attention. That helps today; it does not make every difficulty disappear.'],
          ['Take a pause before we continue', { room: 'The questions wait. Your child sits with you; nothing advances on its own.' }, 'A pause is not a failure to take part. We can begin again when I choose.']
        ] },
        { title: 'One step in view', text: 'I can see the ingredients, but a string of instructions is hard to follow. I want the part I need now.', actions: [
          ['Keep one instruction card beside my bowl', { work: 'One card is in view: “Choose orange icing or fresh berries.” The other instructions are set aside.' }, 'I can look again without having to ask the same question.'],
          ['Ask my child to offer one choice at a time', { work: 'Your child asks only: “Orange icing or fresh berries?” Then waits for your answer.' }, 'I have time to answer. Help can leave the decision with me.']
        ] },
        { title: 'Keep your say', text: 'Someone reaches for the cake to finish it. I still want to decide what goes on top.', actions: [
          ['Choose orange icing and guide the next part', { choice: 'You chose orange icing. Your child follows your choice.', task: 'The cake is being finished with your chosen orange icing.' }, 'They can do the pouring without choosing everything for me.'],
          ['Choose berries and place the first one myself', { choice: 'You chose fresh berries and placed the first one.', task: 'The cake has its first berry, placed by you.' }, 'One small part can be enough. The cake still carries my decision.']
        ] },
        { title: 'Decide when to stop', text: 'We have made something together. I can carry on, or let this be enough for today.', actions: [
          ['Finish this small part with my child', { work: 'The remaining decoration is finished together.', choice: 'You chose to finish this part, with help.' }, 'We finished the part I chose, at a pace I could use.'],
          ['Leave the rest and sit down for tea', { work: 'The remaining ingredients are put away for later.', choice: 'You chose to stop. Tea and company remain available.' }, 'The rest can wait. Stopping does not take away my part in the afternoon.']
        ] }
      ],
      reflection: 'The kitchen changed around Nell’s choices. Support did not require testing, correcting or taking over. This is one authored afternoon, not a universal account of dementia.'
    },
    hearing: {
      person: 'Sam', place: 'The neighbourhood café', art: 'cafe', title: 'I want the whole conversation',
      goal: 'Help plan the next gathering, and contribute something of your own.',
      scope: 'Sam has hearing loss. In this fictional café visit, competing sound and a speaker turning away make some information unavailable to him. Your captions and interface stay complete: no hearing filter or muted sound stands in for his life.',
      props: [
        ['invitation', 'The invitation', 'Sam has caught the place, but not the meeting time.', 'paper'],
        ['table', 'The café table', 'The group is beside the counter and coffee machine.', 'table'],
        ['conversation', 'The conversation', 'People are talking across one another.', 'voices'],
        ['contribution', 'Your contribution', 'Your sketchbook and a very bad joke are ready.', 'book']
      ],
      stages: [
        { title: 'Catch the whole invitation', text: 'I caught “Saturday after next”, but the speaker turned away at the important bit. I want the actual plan, not a guess.', caption: 'Full player caption — Host: “Saturday after next at two, here in the café.” Sam caught the place and day, not the time.', actions: [
          ['Ask the host to write down the invitation', { invitation: 'Written invitation: Saturday after next at two, in the café.' }, 'The time is now there to check. I have not had to pretend I heard it.'],
          ['Ask the host to face me and repeat the time', { invitation: 'The host faces you: “Saturday after next at two.” The time is confirmed.' }, 'A direct repeat gives me the missing part. My request was worth answering.']
        ] },
        { title: 'Choose your seat', text: 'I want to stay with the group. Beside the coffee machine, keeping up is taking work.', caption: 'Environmental caption — The coffee machine runs at the counter; several nearby conversations overlap. No audio is required for this task.', actions: [
          ['Move together to the quieter window table', { table: 'Everyone moves to the window table, away from the counter.' }, 'The group came with me. A quieter seat should not mean sitting alone.'],
          ['Ask for lower music and a face-to-face layout', { table: 'The music is lowered; the chairs now face one another.' }, 'Changing the space makes participating easier. It does not mean I will catch every word.']
        ] },
        { title: 'Keep the thread', text: 'A laugh arrives before I catch the last line. I want to be part of it, not told it does not matter.', caption: 'Full player caption — Nell: “The cake has one job: make the tea look organised.” Two people respond at once; Sam misses the last line.', actions: [
          ['Ask Nell for the line again', { conversation: 'Nell repeats the whole line directly to you. The group leaves space for it.' }, 'Now I can decide for myself whether that was funny. It was. A little.'],
          ['Ask for one speaker at a time', { conversation: 'The group pauses; Nell repeats the line with one speaker at a time.' }, 'Keeping the thread is easier when a conversation leaves room to enter it.']
        ] },
        { title: 'Bring something of your own', text: 'I am not here only to make requests. I brought something for Ruby’s book.', actions: [
          ['Add my sketch of the café window', { contribution: 'Your café-window sketch is on the table, ready for Ruby’s book.' }, 'The drawing gets a good look. I like being known for something I made.'],
          ['Offer my truly terrible gardening joke', { contribution: 'Your joke is on a card: “The gardener left because it was thyme.”' }, 'That groan was deserved. I wanted the conversation; now I have made it worse in my own particular way.']
        ] },
        { title: 'Make the next time easier', text: 'We have agreed where and when. I want the next invitation to arrive in a way I can check.', actions: [
          ['Put the written plan on the noticeboard', { invitation: 'The noticeboard reads: “Saturday after next at two. Café. Keep our agreed group seating.”' }, 'The plan is visible to everyone. An access request has improved the shared invitation.'],
          ['Keep a written copy for our group', { invitation: 'Your group has a written copy: “Saturday after next at two. Café. Keep our agreed group seating.”' }, 'I can check the details later. I do not have to rely on having caught them once.']
        ] }
      ],
      reflection: 'Sam needed access to the same information and conversation—not an easier conversation. His chosen adjustments helped in this setting; other people may want something different.'
    },
    sight: {
      person: 'Imani', place: 'The shared greenhouse', art: 'greenhouse', title: 'I know where I am going',
      goal: 'Reach your potting bench and plant the herbs you came to grow.',
      scope: 'Imani is a blind gardener who knows this greenhouse. This fictional moment uses her familiar route and tactile markers. The problem is an unexpected layout change, not a black-screen maze. All route information remains available to you.',
      props: [
        ['route', 'The familiar route', 'Door, clear centre path, potting bench on the left, pot shelf at its far end.', 'route'],
        ['pots', 'The moved pots', 'A stack of pots has been left on the centre path.', 'pots'],
        ['seeds', 'Your seed tray', 'Your markers: a raised triangle for basil, a raised circle for mint.', 'seeds'],
        ['bench', 'The potting bench', 'Your tools are usually kept along the left edge.', 'table']
      ],
      stages: [
        { title: 'Locate the familiar route', text: 'This is my usual bench. I know the path and use the door edge and bench rail as landmarks.', caption: 'Route description — From the doorway, the centre path runs beside the left potting bench. The pot shelf is at the bench’s far end. A stack of pots currently interrupts the centre path.', actions: [
          ['Check the doorway landmark and the route description', { route: 'Your starting point is confirmed. The centre path and its interruption are identified.' }, 'I have a way of finding my place. Useful information supports that skill.'],
          ['Ask whether anything has moved since last time', { route: 'A neighbour confirms that a stack of pots was left on your usual path.' }, 'The change is named plainly. I can plan what to do with that information.']
        ] },
        { title: 'Something has moved', text: 'The stack is where my clear path should be. I would like the layout to be predictable again.', actions: [
          ['Ask for the pots to return to their usual shelf', { pots: 'The pots are back on their shelf. The centre path is clear.', route: 'Door to potting bench: your familiar centre path is clear again.' }, 'The thing that changed was the path, not my knowledge of it.'],
          ['Agree a clear route around the stack for today', { pots: 'The stack stays put for now. Its position has been clearly described.', route: 'Agreed route for today: clear right-hand path, then left along the bench rail.' }, 'A described alternative works for this visit. Please tell me before changing it again.']
        ] },
        { title: 'Find the seed tray', text: 'My seed packets have the markers I chose. I want to check them without someone choosing the plant for me.', caption: 'Accessible tray description — Raised triangle: basil. Raised circle: mint. The same names are written in the scene cards for every player.', actions: [
          ['Use my raised markers to identify both packets', { seeds: 'Basil and mint are identified using your triangle and circle markers.' }, 'An arrangement that works for me lets me make the choice.'],
          ['Ask for the packet names to be read aloud', { seeds: 'Your neighbour names both packets: basil and mint. The choice stays with you.' }, 'Asking for a label is not asking someone to decide what I grow.']
        ] },
        { title: 'Agree any changes', text: 'A neighbour offers to “tidy” the tools. I would rather agree where they go than discover the change later.', actions: [
          ['Keep the tools in my usual left-edge order', { bench: 'The tools stay in their familiar order along the left edge.' }, 'The familiar order is useful. Leaving it alone is a helpful choice.'],
          ['Agree a new tray and check its position together', { bench: 'A new tool tray is fixed at the left corner, exactly where you agreed.' }, 'A change can help when I am part of deciding it. Ask first; then follow the answer.']
        ] },
        { title: 'Plant what you came for', text: 'The route and tools are settled. Now for the part I actually came here to do.', actions: [
          ['Plant basil for the kitchen window', { seeds: 'Basil is planted in your pot, marked with a raised triangle.' }, 'There. Something for the kitchen, grown by me.'],
          ['Plant mint for the next pot of tea', { seeds: 'Mint is planted in your pot, marked with a raised circle.' }, 'Mint for tea. I am very particular about how much room it gets.']
        ] }
      ],
      reflection: 'Imani’s route, information and choices made the task possible. Blind people use many different strategies; this is hers. Ask before moving objects or offering physical assistance.'
    }
  };

  function create(callbacks = {}) {
    const dialog = document.createElement('dialog');
    dialog.id = 'perspective-dialog'; dialog.className = 'perspective-dialog';
    dialog.setAttribute('aria-labelledby', 'perspective-title');
    dialog.setAttribute('aria-describedby', 'perspective-scope');
    document.body.append(dialog);
    let active = null, step = -1, values = {}, reaction = '', selected = null, complete = false, launcher = null, destroyed = false, noteOpen = false;
    function el(tag, className, text) {
      const item = document.createElement(tag); if (className) item.className = className;
      if (text !== undefined) item.textContent = text; return item;
    }
    function button(text, action, className = '') {
      const item = el('button', className, text); item.type = 'button'; item.addEventListener('click', action); return item;
    }
    function heading(text) { const h = el('h2', '', text); h.id = 'perspective-title'; h.tabIndex = -1; return h; }
    function isAvailable(id) { return Object.hasOwn(scenes, id); }
    function finishClose() {
      if (dialog.open || !active) return;
      const id = active, result = complete, target = launcher;
      active = null; launcher = null;
      const focusBeforeCallback = document.activeElement;
      if (typeof callbacks.onClose === 'function') callbacks.onClose(id, { completed: result });
      const owner = target?.closest('dialog');
      // The host can deliberately focus the new room or another scene on exit.
      // Restore the launcher only when it has not supplied a focus destination.
      if (document.activeElement === focusBeforeCallback && target?.isConnected && !target.hidden && !document.querySelector('dialog[open]') && (!owner || owner.open)) target.focus();
    }
    function close() { if (!active) return; dialog.close(); finishClose(); }
    function render() {
      const scene = scenes[active], inTask = step >= 0 && step < scene.stages.length;
      dialog.dataset.scene = active; dialog.dataset.art = scene.art; dialog.dataset.phase = step < 0 ? 'consent' : inTask ? 'task' : 'reflection';
      const shell = el('div', 'perspective-shell');
      const top = el('header', 'perspective-top');
      top.append(el('p', 'perspective-eyebrow', 'A moment as ' + scene.person), button('Leave this moment', close, 'perspective-leave'));
      const layout = el('div', 'perspective-layout');
      const board = el('section', 'perspective-board'); board.setAttribute('aria-label', 'Your surroundings');
      const art = el('div', 'perspective-art'); art.setAttribute('aria-hidden', 'true');
      board.append(art, el('p', 'perspective-place', scene.place), el('h3', 'perspective-board-title', scene.title));
      const props = el('div', 'perspective-props');
      for (const [id, label, initial, shape] of scene.props) {
        const card = el('article', 'perspective-prop'); card.dataset.prop = id; card.dataset.shape = shape;
        card.dataset.changed = String(values[id] !== initial);
        const icon = el('span', 'perspective-prop-icon'); icon.setAttribute('aria-hidden', 'true');
        card.append(icon, el('h4', '', label), el('p', '', values[id])); props.append(card);
      }
      board.append(props);
      const task = el('section', 'perspective-task');
      const scope = el('p', 'perspective-scope', 'One fictional moment, not an entire condition. Your controls and captions stay complete.'); scope.id = 'perspective-scope';
      let title;
      if (step < 0) {
        title = heading('For this scene, you play ' + scene.person + '.');
        task.append(el('p', 'perspective-eyebrow', 'Optional first-person scene'), title, scope,
          el('p', 'perspective-copy', scene.scope), el('p', 'perspective-goal', scene.goal),
          el('p', 'perspective-small', 'Choose actions to change the scene. There is no time limit, memory test or score. You can leave at any point; this short scene restarts when reopened.'));
        task.append(button('Play this moment', () => { step = 0; render(); }, 'perspective-primary'));
      } else if (inTask) {
        const stage = scene.stages[step];
        const progress = el('ol', 'perspective-progress'); progress.setAttribute('aria-label', 'Scene steps');
        scene.stages.forEach((item, index) => {
          const marker = el('li', '', String(index + 1)); marker.setAttribute('aria-label', item.title + (index < step ? ' — visited' : index === step ? ' — current' : ' — ahead'));
          if (index === step) marker.setAttribute('aria-current', 'step'); marker.dataset.visited = String(index < step); progress.append(marker);
        });
        title = heading(stage.title);
        task.append(progress, el('p', 'perspective-eyebrow', 'Playing ' + scene.person + ' · step ' + (step + 1) + ' of ' + scene.stages.length), title, scope, el('p', 'perspective-copy', stage.text));
        if (stage.caption) task.append(el('p', 'perspective-caption', stage.caption));
        const actions = el('div', 'perspective-actions'); actions.setAttribute('aria-label', 'Choose an action');
        stage.actions.forEach(([label, changes, response], index) => {
          const action = button(label, () => {
            if (selected !== null) return;
            Object.assign(values, changes); reaction = response; selected = index; render();
          }, 'perspective-action');
          action.disabled = selected !== null;
          if (selected === index) action.dataset.selected = 'true';
          actions.append(action);
        });
        task.append(actions);
        if (selected !== null) {
          const result = el('div', 'perspective-reaction'); result.setAttribute('role', 'status');
          const responseTitle = el('h3', '', 'What changed'); responseTitle.tabIndex = -1;
          result.append(responseTitle, el('p', '', reaction)); task.append(result);
          task.append(button(step === scene.stages.length - 1 ? 'Reflect on this moment' : 'Continue the moment', () => { step++; selected = null; reaction = ''; render(); }, 'perspective-primary'));
          title = responseTitle;
        }
      } else {
        title = heading('A moment, not a whole life.');
        task.append(el('p', 'perspective-eyebrow', 'Leaving ' + scene.person + '’s perspective'), title, scope, el('p', 'perspective-copy', scene.reflection),
          el('p', 'perspective-goal', 'Next, you return to your role as Nell’s adult child. What would you ask a real person before assuming what helps?'));
        task.append(button('Return to the Sunday book', () => {
          if (complete) return; complete = true;
          if (typeof callbacks.onFinish === 'function') callbacks.onFinish(active);
          close();
        }, 'perspective-primary'));
      }
      const safety = el('footer', 'perspective-safety');
      safety.append(button('Content note', () => { if (typeof callbacks.onContentNote === 'function') callbacks.onContentNote(); else { noteOpen = !noteOpen; render(); } }),
        button('Skip to the plan', () => { if (typeof callbacks.onPlan === 'function') callbacks.onPlan(); else { close(); window.location.hash = 'plan'; } }));
      task.append(safety);
      if (noteOpen) {
        const note = el('aside', 'perspective-caption'), noteTitle = el('h3', '', 'About this fictional moment'); noteTitle.tabIndex = -1;
        note.append(noteTitle, el('p', '', scene.scope), button('Close content note', () => { noteOpen = false; render(); })); task.append(note); title = noteTitle;
      }
      // Read the current task before its supporting surroundings; on a phone this
      // also keeps the choices close to the top instead of below four prop cards.
      layout.append(task, board); shell.append(top, layout); dialog.replaceChildren(shell);
      if (dialog.open) title.focus();
    }
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    dialog.addEventListener('close', finishClose);
    return {
      open(id) {
        if (destroyed || !isAvailable(id)) return false;
        if (active) close();
        launcher = document.activeElement; active = id; step = -1; selected = null; reaction = ''; complete = false; noteOpen = false;
        values = Object.fromEntries(scenes[id].props.map(([key, , text]) => [key, text]));
        render(); dialog.showModal(); dialog.querySelector('h2').focus(); return true;
      },
      close, isAvailable, isOpen: () => dialog.open,
      destroy() { if (destroyed) return; close(); dialog.remove(); destroyed = true; }
    };
  }
  window.SHPerspective = { create, isAvailable: id => Object.hasOwn(scenes, id) };
}());
