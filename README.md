<div align="center">

<a href="https://dead-ideas.dcysetiawan.com"><img src="images/preview.webp" width="100%" alt="A floating cemetery hill at dusk. A giraffe in a very long scarf, a soup cannon and a jar of sourdough climb out of their graves, then a disco ball replaces the moon."></a>

# The Cemetery of Abandoned Ideas

**Ten terrible ideas are buried on this hill. Dig one up and it gets ten more seconds to be terrible.**

<a href="https://dead-ideas.dcysetiawan.com"><img src="images/play.png" height="80" alt="Enter the cemetery"></a>

**[dead-ideas.dcysetiawan.com](https://dead-ideas.dcysetiawan.com)**

<sub>Runs in the browser, on desktop and phone. Best with sound on.</sub>

</div>

## Here lie

| Name | Cause of death | Epitaph |
| --- | --- | --- |
| **One Scarf for One Giraffe** | Wool | *We budgeted for the neck. We did not budget for the neck.* |
| **Soup, by Cannon** | Success | *Delivery in four seconds. In every direction.* |
| **The Toaster That Asks** | Consent | *It never once made toast. But it always made certain.* |
| **The Silent Alarm Clock** | Overslept | *Woke nobody. Exactly as promised.* |
| **Umbrella for Fish** | The sea | *Kept off the rain. The rest was a problem.* |
| **The Solar-Powered Torch** | Night | *Worked perfectly. At noon.* |
| **The New Me** | Stairs | *Paid for twelve months. Remembered for three days.* |
| **Doughlores, a Sourdough Starter** | A weekend away | *She only asked for flour. And a card, now and then.* |
| **The Great Novel** | A cup of tea | *Fourteen years in the making. One sentence in the end.* |
| **The Standing Chair** | Exhaustion | *It stood up so that you didn't have to.* |

All ten were invented for this hill. No real ideas were harmed.

## Visiting hours

<table>
<tr>
<td width="50%"><img src="images/hill.jpg" alt="The cemetery hill at dusk with Gus the ghost on the path"><br><b>Dig one up.</b> It comes back for ten playable seconds, then dies again in its own special way.</td>
<td width="50%"><img src="images/party.jpg" alt="The same hill lit in disco colours with a mirror ball in the sky"><br><b>Wake everybody.</b> Revive all ten and the moon becomes a disco ball.</td>
</tr>
</table>

- **Bury your own.** Give your idea a name, a cause of death and its last words, then send the grave to a friend. It lives entirely in the link, so only people who have it can pay their respects.
- **Say hello to Gus.** He is the keeper. He is also a ghost. Nobody has brought it up.

## How it's made

- **Three.js** and plain JavaScript, with no build step.
- **No model files and no audio files.** Every body, headstone and sound is made in code.
- **No server.** Visitors' graves are stored in their own links.

## Run it yourself

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/dcysetiawan/dead-ideas.git
cd dead-ideas
npm install
npm start
```

Then open [localhost:3000](http://localhost:3000). There is no build step: change a file in `site/`, refresh, and it's there. You need to be online, because Three.js and the fonts come from a CDN.

```text
site/
├── index.html
├── style.css
└── js/
    ├── ideas.js       the ten ideas: words, bodies, how they play and die. Also Gus
    ├── main.js        graves, camera, revivals, the party, burying an idea
    ├── land.js        the hill, and what is buried in its side
    ├── mat.js         the look and the lighting
    ├── audio.js       the sound
    └── loader.js      Gus digging while the page loads
```

## Licence

[MIT](LICENSE). Clone it, change it, make something new with it.

<br>

<img src="images/footer.svg" width="100%" alt="Gus the ghost floats past a row of headstones with a lantern">

<div align="center">
<sub>Made by <a href="https://dcysetiawan.com">Setiawan</a></sub>
</div>
