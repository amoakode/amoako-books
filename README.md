# Seneroy Books

A plain static website: no build step, no server, no accounts, no tracking, no outside services.

**See it on your computer:** unzip the folder and open `index.html`.

**Put it online:** in the GitHub repository, open Settings, then Pages, choose "Deploy from a branch", pick `main` and `/ (root)`, and save. Any other static host works too, with no build command.

- `index.html`: front page
- `the-sun-has-no-tribe.html`, `the-christ-nobody-wants-to-be.html`: a page for each book, with every chapter
- `read/`: one page per chapter
- `search.html`, `search-text.js`: search across both books
- `books/`: the PDFs of the two novels, matching the text on the site
- `art/`: the pen drawings from the PDF of The Christ Nobody Wants to Be, and the desert pictures made for this site
- `fonts/`: Marcellus and Literata, both under the SIL Open Font License
- `library.html`, `library/`, `covers/`: the sixty-four books copied from LandCheck Books on 28 December 2026, one page each; their chapters are in `read/`
- `service-worker.js`: clears the old Seneroy AI farm app from browsers that visited when it lived at this address. Keep it.
- `app.html`, `market.html` and other farm page names: forward old links to www.aisfarm.com
- `art/farm/`, and the twenty farming books (The Earth Owes Us Nothing, The Poison on the Educated Man’s Plate): added 2 January 2027. The same books are at www.aisfarm.com/books/, which their canonical links point to.
