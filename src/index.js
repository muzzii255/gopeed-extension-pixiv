import * as parser from './parser/parse.js';

gopeed.events.onResolve(async (ctx) => {
  const url = ctx.req.url;

  const artId = parser.extractArtworkId(url);

  if (!artId) {
    throw parser.userError('Invalid Pixiv URL. Could not extract artwork ID.');
  }

  const files = await parser.getImageUrls(url);

  if (files.length === 0) {
    throw parser.userError('No downloadable media found in this artwork.');
  }

  ctx.res = {
    name: `pixiv_${artId}`,
    files: files,
  };
});
