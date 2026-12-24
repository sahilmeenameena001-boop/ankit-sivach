// Reads BLOG/instagram-embeds.txt (Instagram's "Embed" code, pasted one after another) and
// returns one entry per post for the Blogs page. Run as part of `npm run pages`.
//
// To add a post: copy its embed code from Instagram (… → Embed → Copy embed code) and paste it
// at the end of the file. Only each post's permalink is used: the page shows Instagram's own
// caption-free embed (/p/<id>/embed/) in a fixed-size card, so every card is the same size.
// List numbers and the <script src="//www.instagram.com/embed.js"> tags are ignored.
import { readFileSync } from 'node:fs';

export function loadInstagram(file) {
  const text = readFileSync(file, 'utf-8');
  return [...text.matchAll(/<blockquote class="instagram-media"[\s\S]*?<\/blockquote>/g)].map(([block], i) => {
    const url = block.match(/data-instgrm-permalink="([^"?]+)/)[1];
    return {
      n: String(i + 1).padStart(2, '0'),
      kind: /\/reel\//.test(url) ? 'reel' : 'post',
      url,
      embed: `${url}embed/`,
    };
  });
}
