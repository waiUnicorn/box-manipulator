📦 Box Library Reference
A lightweight wrapper library for fast, convenient, and safe manipulation of HTML elements, styles, events, and forms in pure JavaScript.
🚀 1. Creating an Instance (Constructor)
The constructor automatically detects what you pass into it and turns it into a working collection.
javascript
// Search by CSS selector (string)
const box = new Box('.my-class'); 
const box = new Box('#my-id'); 
const box = new Box('div[data-type="active"]'); 

// Passing ready-made DOM elements or collections
const box = new Box(document.getElementById('app'));
const box = new Box(document.querySelectorAll('span'));

// Passing an array of elements
const box = new Box([el1, el2]);

🔍 2. Search and Filter Methods
Static Quick Methods
Allows you to find elements quickly without creating a new instance of the Box class.
javascript
Box.getId('my-id');                 // Returns 1 element
Box.getClass('my-class');         // Returns an array of elements
Box.getTag('div');                // Returns an array of elements
Box.query('.my-selector');        // Returns 1 element (first matched)
Box.queryAll('.my-selector');     // Returns an array of elements

Filter Method only()
Searches for elements inside the current block or filters the current array. Always returns a new Box instance!
javascript
// 1. Search for elements INSIDE a block by selector
new Box('#my-section').only('input.active');

// 2. Filter an array using complex selectors (e.g., pseudo-classes)
new Box('button').only(':not(.disabled)');

// 3. Custom filtering via function
new Box('div').only((el) => el.textContent.includes('Hello'));

🎨 3. Styles and CSS Variables
Getting Styles getStyle()
javascript
const box = new Box('#my-element');

box.getStyle();                  // Returns the entire inline style object
box.getStyle('color');          // Returns the actual (computed) color
box.getStyle('--main-color');   // Returns the value of a CSS variable

Setting Styles style() and styleAsync()
Supports method chaining. Keys can be written in both camelCase and kebab-case.
javascript
const box = new Box('.item');

// Single style
box.style('color', 'red');

// Object of styles
box.style({ 'font-size': '17px', backgroundColor: 'black' });

// Setting CSS variables
box.style('--theme-bg', '#fff');

// Dynamically via function
box.style((el) => ({ opacity: el.matches('.hidden') ? '0' : '1' }));

// Asynchronous setting (guarantees application before the next browser frame)
await box.styleAsync('transform', 'scale(1.2)');

🖱️ 4. Events and Memory Leak Protection
The library utilizes the modern AbortController API, which prevents memory leaks by automatically cleaning up event listeners.
Event Subscriptions on() / off() / trigger()
javascript
const btn = new Box('.save-btn');

// Subscribe to an event
btn.on('click', (e) => {
    console.log('Clicked!');
});

// Subscribe to a one-time event (using native options)
btn.on('click', () => {}, { once: true });

// Emulate triggering a native or custom event
btn.trigger('click');
btn.trigger('myCustomEvent', { id: 42 }); // Passing data to e.detail

// Turn off all events and free memory
btn.off();

📝 5. Content Manipulation
Reading and Writing HTML getHtml() / setHtml()
javascript
const container = new Box('#container');

container.getHtml(); // Returns innerHTML of the first element

container.setHtml('<p>New content</p>'); // Complete replacement of content
container.setHtml('<span>To the start</span>', 'prepend'); // Inserts at the beginning of the block
container.setHtml('<span>To the end</span>', 'append');   // Inserts at the end of the block

Reading and Writing Text getText() / setText()
javascript
const title = new Box('h1');

title.getText(); // Returns textContent without HTML tags
title.setText('New safe text'); // Escapes HTML characters automatically

🏷️ 6. Classes and Attributes
Class Manipulations (classList)
javascript
const card = new Box('.card');

card.addClass('active', 'shadow'); // Add one or several classes
card.removeClass('hidden');        // Remove
card.toggleClass('expanded');      // Toggle on/off
card.hasClass('active');           // Returns true/false

Attribute Manipulations
javascript
const link = new Box('a');

link.getAttr('href'); // Get href value

link.setAttr('target', '_blank'); // Set a single attribute
link.setAttr({ id: 'main-link', title: 'Click me' }); // Set multiple attributes

link.removeAttr('title'); // Remove attribute

📋 7. Form Fields (input, textarea, select)
javascript
const input = new Box('input[type="email"]');

input.val(); // Get field value
input.setVal('test@mail.com'); // Set field value

if (input.isValid()) {
    console.log('The field passed native HTML5 validation!');
}

🔗 8. The self() Method for Custom Operations
This method allows you to access the raw contents of this.box to perform custom actions without breaking the method chain.
javascript
new Box('div')
    .addClass('styled')
    .self((elements) => {
        // Here, 'elements' is the raw array or DOM element inside the box
        console.log('Found elements:', elements.length);
        // If nothing is returned, the chain continues
    })
    .style('color', 'green');

⚠️ 9. Error Handling
By default, errors are logged to the console. You can intercept them by setting a custom handler:
javascript
Box.setErrorHandler((error) => {
    // Send error to an external logger or show a notification to the user
    console.warn('An error occurred in Box:', error.message);
});