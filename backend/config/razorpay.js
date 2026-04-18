const Razorpay = require('razorpay');

let razorpayInstance;

const getRazorpay = () => {
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    console.log('✅ Razorpay initialized');
  }
  return razorpayInstance;
};

module.exports = { getRazorpay };
