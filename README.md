# Installment Manager

Customer monthly installment records rakhne wala chhota software — sirf HTML, CSS aur JavaScript.

## Features
- Customer add karein (name, phone, item, total installments, monthly amount)
- Har customer ki paid installment update karein ("Installment paid" button)
- Galti ho to "Undo last"
- Baqaya installments aur baqaya raash (amount) khud calculate hoti hai
- Search (naam ya item) aur filter (baqaya / clear)
- Summary: total customers, paid installments, remaining installments
- Delete customer (confirmation ke saath)

## Tech
- Plain HTML/CSS/JS — koi framework nahi
- Data browser ke `localStorage` mein save hota hai, yani sirf isi browser mein rehta hai (backup nahi hai)

## Run
Bas `index.html` browser mein khol lein. Editor mein preview button bhi chalta hai.