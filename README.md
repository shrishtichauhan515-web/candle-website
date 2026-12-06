# Handmade Candle Brand Website

A responsive static website built with HTML, CSS and JavaScript.

## Files
- `index.html` — website structure and page sections
- `style.css` — styling and responsive layouts
- `script.js` — editable product catalogue, shopping cart and WhatsApp enquiry forms

## Run locally
Open `index.html` in a browser. For a local development server, use VS Code Live Server.

## Edit products
Open `script.js` and edit the `products` array near the top:
- `name`: product name
- `price`: price in INR (use a number, or `null` until confirmed)
- `description`: product description
- `category`: product category
- `image`: direct image URL

The first three products have suggested names and descriptions based on the project brief. Six other product slots are placeholders. Add real product image URLs when ready.

## Contact
The WhatsApp number is configured in `script.js` as `WHATSAPP_NUMBER` and in `index.html` footer/contact links. Update it if needed.

## Important limitations
This starter project is front-end only. Cart contents are held in browser memory and enquiry forms open WhatsApp with prefilled messages. It does not save orders to a database, securely store uploaded images, process payments, or include a private admin dashboard. Those features require a backend (for example Supabase) and secure authentication.
