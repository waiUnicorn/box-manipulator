/*
 * Box - A lightweight DOM manipulation library.
 * Designed with safe event handling and method chaining.
 */
export default class Box {
    // Storage for connections: DOM element -> array of AbortController instances (prevents memory leaks)
    static _eventSignals = new WeakMap();

    constructor(box) {
        // Attempt to resolve the selector using our "magic" method
        this.box = Box._resolveSelect(box);
    }

    static customErrorHandler = null;

    static defaultErrorHandler(error) {
        console.error('[Box]:', error.message);
    }

    static setErrorHandler(customHandler) {
        if (customHandler !== null && typeof customHandler !== 'function') {
            throw new Error('[Box]: {Error handler must be a function}');
        }
        Box.customErrorHandler = customHandler;
    }

    // Helper method to trigger the handler without creating an instance
    static _triggerError(error) {
        Box.defaultErrorHandler(error);
        if (Box.customErrorHandler) {
            try { 
                Box.customErrorHandler(error); 
            } catch (e) { 
                console.error('[Box]:', e); 
            }
        }
    }

    // The "magic" universal selector resolver
    static _resolveSelect(selector) {
        try {
            if (!selector) throw new Error('Selector or element is required');
            if (selector.nodeType || selector === window || selector === document) return selector;

            if (Array.isArray(selector) || selector instanceof NodeList || selector instanceof HTMLCollection) {
                const arr = Array.from(selector);
                if (arr.length === 0) throw new Error('Passed array or collection is empty');
                return arr;
            }

            if (typeof selector === 'string') {
                const trimmed = selector.trim();
                let elements = document.querySelectorAll(trimmed);
                
                if (elements.length === 0) {
                    const byId = document.getElementById(trimmed);
                    if (byId) return byId;

                    const byClass = document.getElementsByClassName(trimmed);
                    if (byClass.length > 0) return Array.from(byClass);

                    const byTag = document.getElementsByTagName(trimmed);
                    if (byTag.length > 0) return Array.from(byTag);
                    
                    throw new Error(`Element not found by selector or name: "${trimmed}"`);
                }

                const arrResult = Array.from(elements);
                return arrResult.length === 1 ? arrResult : arrResult;
            }
            throw new Error('Unsupported selector type');
        } catch (error) {
            Box._triggerError(error);
            return null;
        }
    }

    // --- DOM SEARCH METHODS ---
    static getId(idName) { return document.getElementById(idName); }
    static getClass(className) { return Array.from(document.getElementsByClassName(className)); }
    static getTag(tagName) { return Array.from(document.getElementsByTagName(tagName)); }
    static query(selector) { return document.querySelector(selector); }
    static queryAll(selector) { return Array.from(document.querySelectorAll(selector)); }

    // --- FALLBACK METHOD FOR DIRECT OPERATIONS ---
    self(callback) {
        if (typeof callback !== 'function') return this.box;
        const result = callback(this.box, this);
        if (result !== undefined) return result;
        return this;
    }

    // --- FILTER METHOD ---
    only(predicate) {
        try {
            if (!predicate) return this;
            let elementsToFilter = [];

            if (Array.isArray(this.box)) {
                elementsToFilter = this.box;
            } else if (this.box && this.box.nodeType === 1) {
                if (typeof predicate === 'string') {
                    return new Box(Array.from(this.box.querySelectorAll(predicate)));
                } else {
                    elementsToFilter = Array.from(this.box.children);
                }
            } else {
                throw new Error('Current box content cannot be filtered');
            }

            let filteredResult = [];
            if (typeof predicate === 'function') {
                filteredResult = elementsToFilter.filter((el, index) => predicate(el, index));
            } else if (typeof predicate === 'string') {
                filteredResult = elementsToFilter.filter(el => el.nodeType === 1 && el.matches(predicate));
            } else {
                throw new Error('Predicate must be a string or a function');
            }

            return new Box(filteredResult);
        } catch (error) {
            Box._triggerError(error);
            return new Box([]);
        }
    }

    // --- STYLE AND CSS VARIABLE METHODS ---
    getStyle(property) {
        try {
            if (!this.box) return null;
            const target = Array.isArray(this.box) ? this.box : this.box;
            if (!target || !target.nodeType) throw new Error('Cannot get styles from this object');

            const computedStyles = window.getComputedStyle(target);
            if (property && typeof property === 'string') {
                if (property.startsWith('--')) return computedStyles.getPropertyValue(property).trim();
                return computedStyles[property] || computedStyles.getPropertyValue(property);
            }
            return target.style;
        } catch (error) {
            Box._triggerError(error);
            return null;
        }
    }

    _applyStyleToElement(element, prop, value) {
        if (!element || element.nodeType !== 1) return;
        if (prop.startsWith('--')) {
            element.style.setProperty(prop, value);
        } else {
            const camelProp = prop.replace(/-([a-z])/g, (g) => g.toUpperCase());
            element.style[camelProp] = value;
        }
    }

    style(arg1, arg2) {
        try {
            if (!this.box) return this;
            const elements = Array.isArray(this.box) ? this.box : [this.box];

            const applyStylesObject = (el, stylesObj) => {
                for (let key in stylesObj) this._applyStyleToElement(el, key, stylesObj[key]);
            };

            elements.forEach((el) => {
                if (typeof arg1 === 'function') {
                    const result = arg1(el);
                    if (typeof result === 'object') applyStylesObject(el, result);
                } else if (typeof arg1 === 'object' && arg1 !== null) {
                    applyStylesObject(el, arg1);
                } else if (typeof arg1 === 'string' && arg2 !== undefined) {
                    this._applyStyleToElement(el, arg1, arg2);
                } else {
                    throw new Error('Invalid arguments for style method');
                }
            });
            return this;
        } catch (error) {
            Box._triggerError(error);
            return this;
        }
    }

    async styleAsync(arg1, arg2) {
        try {
            return new Promise((resolve) => {
                requestAnimationFrame(() => {
                    this.style(arg1, arg2);
                    resolve(this);
                });
            });
        } catch (error) {
            Box._triggerError(error);
            return this;
        }
    }

    // --- SAFE EVENT METHODS (PROTECTED AGAINST MEMORY LEAKS) ---
    on(eventType, callback, options = {}) {
        try {
            if (!this.box) return this;
            const elements = Array.isArray(this.box) ? this.box : [this.box];

            elements.forEach((el) => {
                if (!el || !el.addEventListener) return;
                const controller = new AbortController();
                const signal = controller.signal;

                if (!Box._eventSignals.has(el)) Box._eventSignals.set(el, []);
                Box._eventSignals.get(el).push(controller);

                el.addEventListener(eventType, callback, { ...options, signal });
            });
            return this;
        } catch (error) {
            Box._triggerError(error);
            return this;
        }
    }

    off() {
        try {
            if (!this.box) return this;
            const elements = Array.isArray(this.box) ? this.box : [this.box];

            elements.forEach((el) => {
                const controllers = Box._eventSignals.get(el);
                if (controllers) {
                    controllers.forEach(ctrl => ctrl.abort());
                    Box._eventSignals.delete(el);
                }
            });
            return this;
        } catch (error) {
            Box._triggerError(error);
            return this;
        }
    }

    trigger(eventType, customData = null) {
        try {
            if (!this.box) return this;
            const elements = Array.isArray(this.box) ? this.box : [this.box];

            elements.forEach((el) => {
                let event = customData !== null 
                    ? new CustomEvent(eventType, { detail: customData, bubbles: true })
                    : new Event(eventType, { bubbles: true });
                el.dispatchEvent(event);
            });
            return this;
        } catch (error) {
            Box._triggerError(error);
            return this;
        }
    }

    // --- CONTENT MANIPULATION METHODS ---
    getHtml() {
        try {
            if (!this.box) return null;
            const target = Array.isArray(this.box) ? this.box : this.box;
            if (target && target.nodeType === 1) return target.innerHTML;
            throw new Error('Cannot get HTML from non-element node');
        } catch (error) { Box._triggerError(error); return null; }
    }

    setHtml(htmlString, position = 'replace') {
        try {
            if (!this.box) return this;
            const elements = Array.isArray(this.box) ? this.box : [this.box];
            
            elements.forEach(el => {
                if (!el || el.nodeType !== 1) return;
                switch (position) {
                    case 'replace': el.innerHTML = htmlString; break;
                    case 'prepend': el.insertAdjacentHTML('afterbegin', htmlString); break;
                    case 'append': el.insertAdjacentHTML('beforeend', htmlString); break;
                    default: throw new Error(`Invalid position "${position}"`);
                }
            });
            return this;
        } catch (error) { Box._triggerError(error); return this; }
    }

    getText() {
        try {
            if (!this.box) return null;
            const target = Array.isArray(this.box) ? this.box : this.box;
            if (target && (target.nodeType === 1 || target.nodeType === 3)) return target.textContent;
            throw new Error('Cannot get text from this object');
        } catch (error) { Box._triggerError(error); return null; }
    }

    setText(textString) {
        try {
            if (!this.box) return this;
            const elements = Array.isArray(this.box) ? this.box : [this.box];
            elements.forEach(el => { if (el) el.textContent = textString; });
            return this;
        } catch (error) { Box._triggerError(error); return this; }
    }

    // --- CLASSLIST AND FORM FIELD METHODS ---
    addClass(...classNames) {
        try {
            if (!this.box) return this;
            const elements = Array.isArray(this.box) ? this.box : [this.box];
            elements.forEach(el => { if (el && el.nodeType === 1) el.classList.add(...classNames.flat()); });
            return this;
        } catch (error) { Box._triggerError(error); return this; }
    }

    val() {
        try {
            if (!this.box) return '';
            const target = Array.isArray(this.box) ? this.box : this.box;
            if (target && 'value' in target) return target.value;
            throw new Error('This element does not have a value property');
        } catch (error) { Box._triggerError(error); return ''; }
    }

    setVal(newValue) {
        try {
            if (!this.box) return this;
            const elements = Array.isArray(this.box) ? this.box : [this.box];
            elements.forEach(el => { if (el && 'value' in el) el.value = newValue; });
            return this;
        } catch (error) { Box._triggerError(error); return this; }
    }

    isValid() {
        try {
            if (!this.box) return false;
            const elements = Array.isArray(this.box) ? this.box : [this.box];
            return elements.every(el => el && typeof el.checkValidity === 'function' ? el.checkValidity() : true);
        } catch (error) { Box._triggerError(error); return false; }
    }
}
