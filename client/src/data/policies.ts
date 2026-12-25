import { business } from './business'
export interface Page { title: string; summary: string; sections: [string, string][] }
const contact = `Contact ${business.name} at +91 ${business.phone} or ${business.email}.`
export const pages: Record<string, Page> = {
  about: { title: 'About V Electronics', summary: 'Build • Connect • Innovate', sections: [
    ['What we sell', 'Semiconductor ICs, microcontrollers, sensors, development boards and electronic components.'],
    ['How you can buy', 'Retail orders online, and quotations for wholesale, bulk and Bill of Materials requirements.'],
    ['Who we are', `V Electronics is the online store of ${business.name}, ${business.address}.`],
  ] },
  contact: { title: 'Contact us', summary: 'Questions about parts, orders or quotations.', sections: [] },
  terms: { title: 'Terms and conditions', summary: `These terms apply to orders placed with ${business.name} through this website.`, sections: [
    ['Orders', 'An order is accepted when payment is confirmed. If an item turns out to be unavailable, we will tell you and refund the amount paid for it.'],
    ['Prices', 'Prices are in Indian rupees. The product price, delivery charge and total are shown before you pay.'],
    ['Product use', 'Electronic components need correct handling and wiring. Check the manufacturer datasheet before use. This does not limit your rights under consumer law.'],
    ['Quotations', 'A bulk or BOM request is not an order. Terms are confirmed in the quotation we send.'],
    ['Contact', contact],
  ] },
  privacy: { title: 'Privacy policy', summary: 'What we collect and why.', sections: [
    ['What we collect', 'Name, email, phone, delivery address, order details and the parts lists you send in quotation requests.'],
    ['Why', 'To process and deliver orders, answer quotation requests and keep business records.'],
    ['Payments', 'Razorpay processes payments. We do not receive or store card numbers, UPI PINs or banking passwords.'],
    ['Sharing', 'Details are shared only as needed with the payment and delivery providers, service providers that host this website, or where the law requires it. We do not sell your data.'],
    ['Cookies and browser storage', 'Your cart is kept in your own browser. The payment window may set its own cookies. A sign-in cookie is used for the store owner only.'],
    ['Your choices', `You may ask to see, correct or delete your details. ${contact}`],
  ] },
  shipping: { title: 'Shipping policy', summary: 'How orders are delivered.', sections: [
    ['Delivery charge', 'The delivery charge for your order is shown at checkout before payment.'],
    ['Dispatch and delivery time', 'This depends on the item and your location. Contact us before ordering if you need it by a particular date.'],
    ['Delivery address', 'Please give a complete address, PIN code and reachable mobile number.'],
    ['Help with a delivery', contact],
  ] },
  returns: { title: 'Cancellation and refund policy', summary: 'What to do if something is wrong with an order.', sections: [
    ['No cancellation or return', 'Once payment is made, an order cannot be cancelled, and items cannot be returned because of a change of mind.'],
    ['Wrong, damaged or defective items', 'Contact us as soon as possible with your order number and photos. After checking, we will arrange a replacement or refund.'],
    ['Refunds', 'Approved refunds are made to the original payment method. The time to reach your account depends on your bank or payment provider.'],
    ['Contact', contact],
  ] },
}
