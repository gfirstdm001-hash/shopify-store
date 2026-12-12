export async function addVipTagToOrder(shop, orderId, accessToken) {
    const query= `
        mutation: {
            tagsAdd(id: '${orderId}', tags: ['VIP']) {
                userErrors {
                    message
                }
            }
        }
    }
`;

const response = await fetch(`https://${shop}/admin/api/2026-10/graphql.json`, {
    method:'POST',
    headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': accessToken
     },
     body: JSON.stringify({query: query})
});

const result = await response.json();
  console.log('GraphQL Tag Result:', JSON.stringify(result));
}