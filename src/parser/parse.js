const headers = {
  accept: 'application/json',
  'accept-language': 'en-US,en;q=0.7',
  'cache-control': 'no-cache',
  pragma: 'no-cache',
  priority: 'u=1, i',
  'sec-ch-ua': '"Chromium";v="146", "Not-A.Brand";v="24", "Brave";v="146"',
  'sec-ch-ua-mobile': '?0',
  'sec-ch-ua-platform': '"Linux"',
  'sec-fetch-dest': 'empty',
  'sec-fetch-mode': 'cors',
  'sec-fetch-site': 'same-origin',
  'sec-gpc': '1',
  'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36',
};

// Gopeed only shows MessageError to the user; any other error is swallowed and
// Gopeed falls back to downloading the page itself as an HTML file.
function userError(message) {
  return typeof MessageError === 'function' ? new MessageError(message) : new Error(message);
}

// Handles /artworks/123, /en/artworks/123 and trailing #fragments or ?queries.
function extractArtworkId(url) {
  const match = url.match(/\/artworks\/([0-9]+)/);
  return match ? match[1] : null;
}

async function getImageUrls(url) {
  const artID = extractArtworkId(url);
  if (!artID) throw userError('Invalid Pixiv URL. Could not extract artwork ID.');

  const resp = await fetch(`https://www.pixiv.net/ajax/illust/${artID}/pages?lang=en`, {
    headers: {
      ...headers,
      referer: `https://www.pixiv.net/en/artworks/${artID}`,
    },
  });

  if (!resp.ok) {
    throw userError(`Pixiv request failed with status ${resp.status}. The artwork may be deleted or require login.`);
  }

  const data = await resp.json();
  if (data.error || !Array.isArray(data.body)) {
    throw userError(`Pixiv returned an error: ${data.message || 'no pages found'}`);
  }
  const files = [];

  for (const row of data.body) {
    const imgUrl = row.urls.original;
    const filename = imgUrl.split('/').pop();
    files.push({
      name: filename,
      req: {
        url: imgUrl,
        extra: {
          header: {
            referer: 'https://www.pixiv.net/',
            'user-agent':
              'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36',
          },
        },
      },
    });
  }

  return files;
}

export { getImageUrls, extractArtworkId, userError };
