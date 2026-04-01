📦 Справочник по библиотеке Box
Легковесная библиотека-обертка для быстрой, удобной и безопасной работы с HTML-элементами, стилями, событиями и формами на чистом JavaScript.
🚀 1. Создание экземпляра (Конструктор)
Конструктор автоматически определяет, что вы в него передали, и превращает это в рабочую коллекцию.
javascript
// Поиск по CSS селектору (строка)
const box = new Box('.my-class'); 
const box = new Box('#my-id'); 
const box = new Box('div[data-type="active"]'); 

// Передача уже готовых DOM-элементов или коллекций
const box = new Box(document.getElementById('app'));
const box = new Box(document.querySelectorAll('span'));

// Передача массива элементов
const box = new Box([el1, el2]);

🔍 2. Методы поиска и фильтрации
Статические быстрые методы
Позволяют быстро находить элементы без создания экземпляра класса Box.
javascript
Box.getId('my-id');                 // Возвращает 1 элемент
Box.getClass('my-class');         // Возвращает массив элементов
Box.getTag('div');                // Возвращает массив элементов
Box.query('.my-selector');        // Возвращает 1 элемент (первый совпавший)
Box.queryAll('.my-selector');     // Возвращает массив элементов

Метод фильтрации only()
Ищет элементы внутри текущего блока или фильтрует текущий массив. Всегда возвращает новый экземпляр Box!
javascript
// 1. Поиск элементов ВНУТРИ блока по селектору
new Box('#my-section').only('input.active');

// 2. Фильтрация массива через сложные селекторы (например, псевдоклассы)
new Box('button').only(':not(.disabled)');

// 3. Кастомная фильтрация через функцию
new Box('div').only((el) => el.textContent.includes('Привет'));

🎨 3. Стили и CSS-переменные
Получение стилей getStyle()
javascript
const box = new Box('#my-element');

box.getStyle();                  // Вернет весь объект инлайн-стилей
box.getStyle('color');          // Вернет актуальный (computed) цвет
box.getStyle('--main-color');   // Вернет значение CSS-переменной

Установка стилей style() и styleAsync()
Поддерживают цепочки вызовов. Ключи можно писать как в camelCase, так и через дефис.
javascript
const box = new Box('.item');

// Одиночный стиль
box.style('color', 'red');

// Пачка стилей через объект
box.style({ 'font-size': '17px', backgroundColor: 'black' });

// Установка CSS-переменных
box.style('--theme-bg', '#fff');

// Динамически через функцию
box.style((el) => ({ opacity: el.matches('.hidden') ? '0' : '1' }));

// Асинхронная установка (гарантирует применение в кадре браузера)
await box.styleAsync('transform', 'scale(1.2)');

🖱️ 4. События и защита памяти
В библиотеке используется современный механизм AbortController, который защищает приложение от утечек памяти.
Включение и выключение событий on() / off() / trigger()
javascript
const btn = new Box('.save-btn');

// Подписка на событие
btn.on('click', (e) => {
    console.log('Клик!');
});

// Подписка на одноразовое событие (нативные опции)
btn.on('click', () => {}, { once: true });

// Имитация вызова нативного или кастомного события
btn.trigger('click');
btn.trigger('myCustomEvent', { id: 42 }); // Передача данных в e.detail

// Полное отключение всех событий и очистка памяти
btn.off();

📝 5. Работа с контентом
Чтение и запись HTML getHtml() / setHtml()
javascript
const container = new Box('#container');

container.getHtml(); // Вернет innerHTML первого элемента

container.setHtml('<p>Новый текст</p>'); // Полная замена контента
container.setHtml('<span>В начало</span>', 'prepend'); // Вставка в начало блока
container.setHtml('<span>В конец</span>', 'append');   // Вставка в конец блока

Чтение и запись Текста getText() / setText()
javascript
const title = new Box('h1');

title.getText(); // Вернет textContent без HTML тегов
title.setText('Новый безопасный текст'); // Экранирует HTML

🏷️ 6. Работа с Классами и Атрибутами
Манипуляции с классами (classList)
javascript
const card = new Box('.card');

card.addClass('active', 'shadow'); // Добавить один или несколько
card.removeClass('hidden');        // Удалить
card.toggleClass('expanded');      // Переключить (вкл/выкл)
card.hasClass('active');           // Вернет true/false (есть ли класс)

Манипуляции с атрибутами
javascript
const link = new Box('a');

link.getAttr('href'); // Получить значение href

link.setAttr('target', '_blank'); // Установить один атрибут
link.setAttr({ id: 'main-link', title: 'Нажми' }); // Установить пачку через объект

link.removeAttr('title'); // Удалить атрибут

📋 7. Работа с формами (input, textarea, select)
javascript
const input = new Box('input[type="email"]');

input.val(); // Получить значение поля
input.setVal('test@mail.com'); // Установить значение поля

if (input.isValid()) {
    console.log('Поле прошло встроенную HTML5 валидацию!');
}

🔗 8. Метод self() для кастомных операций
Метод "проваливается" внутрь this.box для совершения любых нестандартных манипуляций, не ломая при этом общую цепочку вызовов.
javascript
new Box('div')
    .addClass('styled')
    .self((elements) => {
        // Здесь elements — это чистый массив или DOM-элемент из коробки
        console.log('Найдено элементов:', elements.length);
        // Если ничего не возвращаем (нет return), цепочка продолжается дальше
    })
    .style('color', 'green');

⚠️ 9. Обработка ошибок
По умолчанию ошибки выводятся в консоль. Вы можете перехватить их через свой собственный обработчик:
javascript
Box.setErrorHandler((error) => {
    // Отправка ошибки в логгер или вывод красивого уведомления юзеру
    console.warn('Произошла ошибка в Box:', error.message);
});

