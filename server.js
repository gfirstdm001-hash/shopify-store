import express from 'express';
import crypto from'crypto'
import router, {installedStores} from './shopify.routes.js'
import { addVipTagToOrder } from './shopify.api.js';

const app = express();
const port = process.env.PORT
const storeSecret = process.env.SHOPIFY_SECRET


app.post('/webhook', express.raw({ type: 'application/json' }), async  (req, res) => {
  const hMac = req.get('X-Shopify-Hmac-Sha256');
  const shop = req.get('X-Shopify-Shop-Domain');
    const body = req.body;

    const hash = crypto
      .createHmac('sha256', storeSecret)
      .update(body)
      .digest('base64');

      if(hash !== hMac){
        return res.status(401).send('Unauthorized');
      }

      const order = JSON.parse(body);
       console.log(`New order #${order.order_number} from ${shop} | Total: ${order.total_price}`);
      
      const accessToken = installedStores[shop];
      if(accessToken && Number(order.total_price) > 100){
      await addVipTagToOrder(shop, accessToken, order.admin_graphql_api_id);
      }
      res.status(200).send('OK');
    });
    
    app.use('/', router);

    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });