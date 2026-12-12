import express from 'express';
const router = express.Router();

const storeId= process.env.SHOPIFY_API_KEY
const appUrl = process.env.APP_URL

const SCOPES = 'read_orders,write_orders';
export const installedStores = {};

router.get('/auth', (req, res) => {
  const shop = req.query.shop;
  if(!shop){
    return res.status(400).send('Missing shop parameter');
  }
  const redirectUrl =`${appUrl}/auth/callback`;
  // Handle authentication logic here
  const installUrl = `https://${shop}/admin/oauth/authorize?client_id=${storeId}&scope=${SCOPES}&redirect_uri=${redirectUrl}`;
  res.redirect(installUrl);
})

router.get('/auth/callback', async (req, res) => {
  const { code, shop } = req.query;

  if (!code || !shop) {
    return res.status(400).send('Missing code or shop parameter');
  }

  try {
    const response = await fetch(`https://${shop}/admin/oauth/access_token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: storeId,
        client_secret: storeSecret,
        code
      })
    });

    if (!response.ok) {
      return res.status(400).send(
        'Shopify rejected token exchange, start fresh'
      );
    }
    const rawText = await response.text();
    const data = JSON.parse(rawText);

    installedStores[shop] = data.access_token;

    console.log('SUCCESS! Installed on:', shop);
    console.log('Full Shopify JSON:', data);
    console.log('Permanent Access Token:', data.access_token);

    res.send('App installed successfully! You can now close this window.');
  } catch (error) {
    console.error(error);
    res.status(500).send('Token exchange failed');
  }
});

export default router;