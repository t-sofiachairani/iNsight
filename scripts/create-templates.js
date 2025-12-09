// Script to create email templates for all segments
const https = require('https');
const http = require('http');

const BASE_URL = 'http://localhost:4000/api/email';

const templates = [
  {
    template_name: 'Win-back Sleeping Regulars',
    subject: 'We Miss You! Come Back with Exclusive 20% Off',
    body: `Hi {Customer_Name},

We noticed it's been a while since your last visit, and we truly miss having you as part of our community!

As one of our valued customers, we want to make your return extra special. Here's an exclusive voucher just for you:

🎁 Use code COMEBACK20 for 20% off your next purchase

This offer is our way of saying thank you for being part of our journey. Whether you're eyeing the latest iPhone or any of our premium products, now is the perfect time to treat yourself.

Your satisfaction matters to us, and we'd love to welcome you back.

Best regards,
The iNsight Team

P.S. This exclusive offer expires in 7 days - don't miss out!`,
    segment_id: 'sleeping-regulars',
    status: 'active'
  },
  {
    template_name: 'Activate Price-Sensitive One-Timers',
    subject: 'Exclusive Deal Just For You - Limited Time!',
    body: `Hi {Customer_Name},

Thank you for choosing us for your recent purchase! We hope you're loving your {Favorite_Product}.

We have something special for valued customers like you:

💰 SAVE15 - Get 15% off your next order
⚡ Valid for the next 7 days only
🎯 No minimum purchase required

Why shop with us again?
✓ Authentic products guaranteed
✓ Competitive prices
✓ Fast and secure delivery
✓ Exclusive member deals

Your previous purchase shows great taste, and we think you'll love our latest collection. Browse now and use your exclusive discount code at checkout.

Shop smart, save more!

Best regards,
The iNsight Team

P.S. This code is exclusively for you - share it with friends and earn rewards!`,
    segment_id: 'price-sensitive-one-timers',
    status: 'active'
  },
  {
    template_name: 'Premium Loyalist VIP Program',
    subject: 'VIP Exclusive: Premium Rewards for Our Best Customers',
    body: `Dear {Customer_Name},

As one of our most distinguished Premium Loyalist members, you deserve nothing but the best.

We're thrilled to offer you exclusive VIP benefits:

👑 VIP25 - 25% off your next premium purchase
🌟 Early access to new iPhone launches
🎁 Complimentary premium gift wrapping
📦 Priority processing and express delivery
💎 Dedicated VIP customer support

Your loyalty has not gone unnoticed. Over the past months, you've been an integral part of our success, and we want to show our appreciation with benefits that match your status.

Explore our latest premium collection:
• iPhone 15 Pro Max - Latest flagship
• Premium accessories and cases
• Exclusive limited edition colors
• AppleCare+ with special VIP rates

Thank you for choosing us as your trusted technology partner.

Warm regards,
The iNsight VIP Team

P.S. Your VIP status includes lifetime priority support - we're always here for you.`,
    segment_id: 'premium-loyalist',
    status: 'active'
  },
  {
    template_name: 'Nurture Rising Stars',
    subject: "You're On Fire! Keep the Momentum Going 🔥",
    body: `Hi {Customer_Name},

We've noticed something amazing - you're becoming one of our favorite customers! 🌟

Your recent engagement shows you have great taste in technology, and we want to reward that momentum with something special:

⭐ STAR10 - Enjoy 10% off your next order
🚀 Stack it with ongoing promotions
💫 Exclusive access to Rising Stars deals

Why you're a Rising Star:
✓ {Last_Purchase} - Recent active shopper
✓ Excellent product choices
✓ Part of our growing community

Here's what's trending with Rising Stars like you:
• Latest iPhone models
• Trending accessories
• Smart home devices
• Premium audio gear

Keep shining bright! Your journey with us is just getting started, and we're excited to be part of it.

Ready to level up? Use your Rising Star discount today and discover why our community loves shopping with us.

Best regards,
The iNsight Team

P.S. Refer a friend and both of you get extra 5% off - grow together! 🌱`,
    segment_id: 'rising-stars',
    status: 'active'
  }
];

function postRequest(url, data) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const postData = JSON.stringify(data);

    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || 4000,
      path: urlObj.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(JSON.parse(body));
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${body}`));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function createTemplates() {
  console.log('🚀 Creating email templates for all segments...\n');
  
  let created = 0;
  let failed = 0;

  for (const template of templates) {
    try {
      const response = await postRequest(`${BASE_URL}/templates`, template);
      console.log(`✅ Created: ${template.template_name}`);
      console.log(`   Segment: ${template.segment_id}`);
      console.log(`   ID: ${response.data.templateId}\n`);
      created++;
    } catch (error) {
      console.error(`❌ Failed to create: ${template.template_name}`);
      console.error(`   Error: ${error.message}\n`);
      failed++;
    }
  }

  console.log('═══════════════════════════════════════');
  console.log(`✅ Successfully created: ${created} templates`);
  console.log(`❌ Failed: ${failed} templates`);
  console.log('═══════════════════════════════════════\n');
  
  if (created > 0) {
    console.log('🎉 Templates are ready to use in Email CMS!');
  }
}

// Run the script
createTemplates().catch(error => {
  console.error('💥 Script failed:', error.message);
  process.exit(1);
});
