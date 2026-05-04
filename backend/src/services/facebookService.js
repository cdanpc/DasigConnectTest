const axios = require('axios');
require('dotenv').config();

const PAGE_ID = process.env.FACEBOOK_PAGE_ID;
const PAGE_ACCESS_TOKEN = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
const API_VERSION = process.env.FACEBOOK_API_VERSION || 'v25.0';
const BASE_URL = `https://graph.facebook.com/${API_VERSION}`;

exports.publishPhotoPost = async (imageUrl, caption, tags = []) => {
  if (!PAGE_ACCESS_TOKEN || PAGE_ACCESS_TOKEN === 'your_page_access_token_here') {
    throw new Error('Facebook Page Access Token is not configured. Add it to backend/.env');
  }

  if (!PAGE_ID || PAGE_ID === 'your_page_id_here') {
    throw new Error('Facebook Page ID is not configured. Add it to backend/.env');
  }

  const hashtagText = tags.length
    ? '\n\n' + tags.map(t => `#${t.trim().replace(/\s+/g, '')}`).join(' ')
    : '';
  const fullCaption = caption + hashtagText;

  try {
    // Step 1 — Upload photo without publishing
    const uploadResponse = await axios.post(
      `${BASE_URL}/${PAGE_ID}/photos`,
      null,
      {
        params: {
          url: imageUrl,
          published: false,
          access_token: PAGE_ACCESS_TOKEN
        }
      }
    );

    const photoId = uploadResponse.data.id;
    console.log('FB Step 1 — photo uploaded, photo_id:', photoId);
    if (!photoId) throw new Error('Photo upload failed — no photo ID returned');

    // Step 2 — Create feed post with photo attached
    const feedResponse = await axios.post(
      `${BASE_URL}/${PAGE_ID}/feed`,
      null,
      {
        params: {
          message: fullCaption,
          attached_media: JSON.stringify([{ media_fbid: photoId }]),
          published: true,
          access_token: PAGE_ACCESS_TOKEN
        }
      }
    );

    console.log('FB Step 2 — feed post response:', feedResponse.data);
    return feedResponse.data.id;
  } catch (err) {
    const fbMessage = err.response?.data?.error?.message || err.message;
    throw new Error(`Facebook API error: ${fbMessage}`);
  }
};
