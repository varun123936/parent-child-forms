uilt‑in Pipes with Examples
DatePipe
Formats dates into readable strings.

html
<p>{{ today | date:'fullDate' }}</p>
<!-- Output: Tuesday, December 16, 2025 -->
UpperCasePipe
Converts text to uppercase.

html
<p>{{ 'angular pipes' | uppercase }}</p>
<!-- Output: ANGULAR PIPES -->
LowerCasePipe
Converts text to lowercase.

html
<p>{{ 'HELLO WORLD' | lowercase }}</p>
<!-- Output: hello world -->
CurrencyPipe
Formats numbers as currency.

html
<p>{{ 2500 | currency:'INR' }}</p>
<!-- Output: ₹2,500.00 -->
PercentPipe
Formats numbers as percentages.

html
<p>{{ 0.75 | percent }}</p>
<!-- Output: 75% -->
DecimalPipe
Formats numbers with decimal places.

html
<p>{{ 3.14159 | number:'1.2-2' }}</p>
<!-- Output: 3.14 -->
JsonPipe
Displays objects/arrays as JSON.

html
<p>{{ {name:'Varun', role:'Dev'} | json }}</p>
<!-- Output: { "name": "Varun", "role": "Dev" } -->
SlicePipe
Extracts a portion of an array or string.

html
<p>{{ 'AngularPipes' | slice:0:7 }}</p>
<!-- Output: Angular -->
⚠️ Key Notes for Interviews
Purpose: Pipes transform data in templates without extra logic in components.

Syntax: {{ value | pipeName:parameter }}.

Chaining: You can combine multiple pipes:

html
{{ today | date:'short' | uppercase }}
Custom pipes: If built‑in ones don’t fit, you can create your own with @Pipe.

🎯 Interview Questions You Might Face
What are pipes in Angular?

Difference between built‑in and custom pipes?

Can you chain multiple pipes?

How does DatePipe handle localization?

When would you use JsonPipe in debugging?

Summary: Built‑in pipes like date, uppercase, currency, percent, decimal, json, and slice are quick ways to format data in Angular templates. They save boilerplate code and make templates declarative.