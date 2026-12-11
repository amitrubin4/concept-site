# CONCEPT — Barber Studio

אתר תדמית למספרת הגברים CONCEPT, קדושי בלזן 2, חולון.
A static, three-language (Hebrew / English / French) site for the CONCEPT men's barbershop in Holon.

**שימו לב:** חלק מהתוכן (שמות הספרים, מחירים, תאריכי קורסים והמלצות) הוא לדוגמה בלבד, ויוחלף בפרטים אמיתיים לפני העלייה לאוויר.

## הרצה מקומית / Run locally

```
python -m http.server 8000
```

then open http://localhost:8000

## Structure

- `index.html` — the page (Hebrew is the source language)
- `i18n.js` — English and French translations
- `script.js` — menu, language switcher, gallery, booking form
- `styles.css` — styles
- `assets/` — compressed images and video
