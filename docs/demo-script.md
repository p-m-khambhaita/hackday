# Demo script — what to say while the product runs

Three versions of the same five-part presentation. Pick one, read it in your own words, and keep the product tour running behind you. In the deck, press **S** to open this script beside the slides, or **Pop out** to put it on a second screen. Lines like `Demo 3:` match what the tour is showing at that moment.

Facts used here come from the PRD and story guide. Where a line says **[edit]**, it is about *you*, so check it is true before you say it. Nothing here claims measured impact, accessibility conformance or medical accuracy, and the product does not either.

## A · 60 seconds · Straight to the point

### Cover
Hi, I'm [edit: your name]. This is Still Here, a playable story about memory loss, hearing loss, sight loss and loneliness.

### 1 · Who it's for and the problem
Most of us know *about* dementia or hearing loss. Few of us have noticed what an ordinary Sunday asks of someone living with it. It's for adults with little direct experience, and it has to be playable by the people it portrays.

### 2 · The live product
It's live now at p-m-khambhaita dot github dot io slash hackday. No install, no account, no score. You play as Nell, Sam or Imani for one small day each.
- Demo 2: Here Nell can mark her place in the recipe. Her choice changes the room.
- Demo 5: Sam gets a written time. Access is part of the story, not a filter.
- Demo 7: The ending makes "sometime" into a specific invitation.

### 3 · What I did myself
I set the direction: play as the person, not read about them. I pushed it from a page of explanations to a first-person game, set the rules it must keep, and tested each version. [edit: add what you wrote or decided yourself.] I built it with Claude and Codex, two AI coding agents.

### 4 · One thing I learned
Explaining isn't enough. It only started to land when you had something to do and your choice changed the room.

### 5 · The next improvement
Put it in front of the people it portrays. A lived-experience review of all six tales, then fix what they'd change.

## B · 2 minutes · Story-led

### Cover
I'm [edit: your name]. I'll show you Still Here. Let it run behind me; I'll point at things as they come up.

### 1 · Who it's for and the problem
Think of someone you love who has started to lose their place in a recipe, or can't follow a table of people talking, or whose garden has been tidied in a way they didn't choose. We're told the facts about these things. We're rarely shown what the moment asks of them, or the small change that makes it easier.

Still Here is for adults who haven't lived this up close: family, neighbours, colleagues. It's also built so disabled people, older people, carers and bereaved people can play the story that represents them.

### 2 · The live product
This is the real thing, live at its public address, running in a browser with nothing to install. Six tales, three acts. You are the person, in first person.
- Demo 1: Every tale opens by telling you who you are and what day it is.
- Demo 2: Nell clips her recipe so she can keep her place. It's her tool, her choice.
- Demo 3: A visit is postponed. Nobody arrives as a reward. That's what loneliness often looks like: an ordinary message.
- Demo 4: Six months on, Nell decides what help looks like. Help without taking over.
- Demo 5: Sam gets the full conversation. His difficulty and the player's access are kept separate.
- Demo 6: Imani decides where her pots belong, and the route in the world really opens.
- Demo 7: The last tale turns "sometime" into a plan someone can answer.
- Demo 8: The map: nothing is locked. There's an optional tale about grief with its own warning; I've left it out of this tour on purpose.

### 3 · What I did myself
I chose the idea: a story you live rather than a lesson about someone. I wrote the brief for three acts, from early memory loss through to hearing and sight and loss, with small tales inside each. I wasn't happy when it felt static or like someone else's story, so I pushed it toward first person, a full-screen game, hints that point you to the next step, and a world that moves. I reviewed every version and sent back what didn't work: mouse look, keyboard choices, this demo. [edit: add anything you wrote, drew or decided yourself.] I built it with two AI coding agents, Claude and Codex, and I directed and tested the result.

### 4 · One thing I learned
My first version explained each person to you. It was accurate, and it didn't land. It started to land when you stopped reading about Nell and became her, with a task: clip the recipe, ask for the time in writing, put the pots back. The same facts, but with agency, were different.

### 5 · The next improvement
Before anything else I'd put it in front of the people it portrays: people living with memory loss, hearing loss and sight loss, and people who've been bereaved. Review each tale with them, change what they'd change, then test it with screen readers on real devices. Until then it's a review edition, and I don't claim it works.

## C · 3 minutes · Design and craft

### Cover
I'm [edit: your name]. Still Here is a static, offline-capable web game: no build step, no backend, no data collected. I'll cover the problem, run the live product, and be straight about what's mine and what isn't.

### 1 · Who it's for and the problem
The problem is empathy by information. Awareness campaigns and simulations tend to either list facts or claim to reproduce a condition, which can slide into pity. This avoids both: there are no vision blur filters, no black-screen mazes and no hearing filters. Access stays complete for every player, and each character's difficulty is shown through their situation.

The audience is adults with little direct experience, and the success hypothesis is modest and testable: after playing, someone can name one specific barrier, one thing the character wanted, and one useful response. That's a hypothesis, not a result.

### 2 · The live product
Live at its public address on GitHub Pages. Plain JavaScript, canvas, semantic HTML, generated audio, and no runtime dependencies. Everything also works from a list of objects, so a mouse, a keyboard or a screen reader can all finish the story.
- Demo 1: Openings are manual in ordinary play. This tour auto-advances only because I started it.
- Demo 2: Cause and effect is physical: the recipe clip is an object, and its state persists.
- Demo 3: Loneliness handled through one ordinary moment, without proving anything about everyone.
- Demo 4: Agency: she makes the request, and the story respects it.
- Demo 5: Two layers of text: what Sam caught, and the full caption for the player.
- Demo 6: The pots move in the world as well as in the text. State drives geometry, collision and the route.
- Demo 7: The ending hands you something specific to carry out of the game.
- Demo 8: Map, three acts, nothing locked. Grief has a separate consent step and is excluded from this tour.
Controls: click the scene to lock the mouse, WASD to move, click or Space to interact, 1 to 9 or arrows to choose. There are touch controls too, and every choice works from the object list.

### 3 · What I did myself
Product direction, the story shape, the constraints and the testing. Specifically: I chose three acts with tales inside, and the stages of memory loss in act one; I set the rules (fictional only, no scores, no timers, no distortion effects, everything keyboard-playable); and I repeatedly pushed back on the build, asking for first person, flowing UI, better hints, mouse lock and keyboard choices. [edit: add what you personally wrote, researched or tested.] The code was written by Claude and Codex under my direction, and I'm saying that plainly because it's part of how this was made.

### 4 · One thing I learned
That agency is the content. I'd built a thoughtful explainer first, and the feedback was that it felt like someone else's perspective. Rebuilding it so that your choice changes the room, rather than telling you what it's like, was a design change and not a polish pass. The same lesson applied to the interface: a UI you have to hold a mouse button to use isn't accessible in any story.

### 5 · The next improvement
A lived-experience review. Automated tests cover structure, state and cleanup; they can't tell me whether Nell's tale is true to someone living with memory loss. Next: co-review with disabled and bereaved contributors, a screen-reader and physical-device pass, then a small player study of whether people can name a barrier and a useful response afterwards.

## D · 3 minutes · Walkthrough with impact

### Cover
Think of the last time you said, "We should catch up sometime." Now imagine you're the one waiting for sometime. I'm [edit: your name], and this is Still Here.

### 1 · Who it's for and the problem
We're told the facts about dementia, hearing loss, sight loss and loneliness. What we're rarely shown is what an ordinary Sunday asks of someone living with them. And the help is small: a recipe step clipped in place, a time written down, pots put back where she keeps them. Most empathy tools either lecture you, or fake a condition and invite pity. Still Here is for adults who haven't lived this up close, and the people it portrays have to be able to play it too.

### 2 · The live product
It's live right now at its public address, and I'm going to let it run. Six tales, three acts. You don't read about Nell. You are Nell.
- Demo 1: Every tale starts the same way: who you are, and what day it is.
- Demo 2: Nell clips her recipe to keep her place. Her tool. Her choice.
- Demo 3: Now a visit is postponed. Nobody turns up as a reward. That's loneliness: one ordinary message.
- Demo 4: Six months on, Nell says what help looks like. Help without taking over.
- Demo 5: Sam, who has hearing loss, gets the whole conversation. Access is part of the story, not a filter.
- Demo 6: Imani decides where her pots belong, and the route in the world really opens.
- Demo 7: The last tale turns "sometime" into a plan someone can answer.
- Demo 8: And the map. Nothing's locked. There's an optional tale about grief with its own warning, and I've left it out of this tour on purpose.

### 3 · What I did myself
I set the direction: play as the person, don't read about them. When early versions felt static, like someone else's story, I pushed for first person, full screen and hints that point the way. I set the rules: fictional only, no scores, no timers, no simulated impairments. And I tested every version and sent back what wasn't right. I built it with Claude and Codex, two AI coding agents. [edit: add what you wrote or decided yourself.]

### 4 · One thing I learned
Explaining isn't understanding. My first version told you about each person, accurately, and it didn't land. It worked when you became Nell, with something to do, and your choice changed the room.

### 5 · The next improvement
Put it in front of the people it portrays. A lived-experience review of all six tales, with people living with memory, hearing and sight loss, and people who've been bereaved. Change what they'd change. Then screen readers and real devices. Until then it's a review edition, not a proven one. So, next time you say "sometime": make it a date.
