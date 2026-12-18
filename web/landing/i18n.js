/* Rabbit/Notes: local interface language only; no translation of user content. */
(() => {
  'use strict';
  const pairs = [
  [
    "KRYPTERAD ANTECKNING",
    "ENCRYPTED NOTE"
  ],
  [
    "Utan konto",
    "No account"
  ],
  [
    "Krypteras i webbläsaren",
    "Encrypted in the browser"
  ],
  [
    "Giltig 1 h – 30 d",
    "Valid 1 h – 30 d"
  ],
  [
    "Byggt för privat delning.",
    "Built for private sharing."
  ],
  [
    "Kryptering i din webbläsare",
    "Encryption in your browser"
  ],
  [
    "Anteckningen krypteras på din enhet innan den skickas till servern.",
    "The note is encrypted on your device before it is sent to the server."
  ],
  [
    "En öppning",
    "One opening"
  ],
  [
    "Efter en lyckad öppning kan länken inte användas för att läsa den igen.",
    "After a successful opening, the link cannot be used to read it again."
  ],
  [
    "Gör en ännu inte öppnad anteckning otillgänglig.",
    "Makes a note that has not been opened yet unavailable."
  ],
  [
    "Inget konto",
    "No account"
  ],
  [
    "Mottagaren öppnar länken utan konto.",
    "The recipient opens the link without an account."
  ],
  [
    "Läs om säkerheten",
    "Read about security"
  ],
  [
    "Något som bara ska läsas en gång?",
    "Something that should only be read once?"
  ],
  [
    "Vanliga frågor – Rabbit/Notes",
    "Frequently asked questions – Rabbit/Notes"
  ],
  [
    "Rabbit/Notes – En anteckning. En öppning.",
    "Rabbit/Notes – One note. One opening."
  ],
  [
    "Integritet – Rabbit/Notes",
    "Privacy – Rabbit/Notes"
  ],
  [
    "Så fungerar det – Rabbit/Notes",
    "How it works – Rabbit/Notes"
  ],
  [
    "Säkerhet – Rabbit/Notes",
    "Security – Rabbit/Notes"
  ],
  [
    "Du har fått ett krypterat meddelande - Rabbit/Notes",
    "You have received an encrypted message - Rabbit/Notes"
  ],
  [
    "Rabbit/Notes - Hem",
    "Rabbit/Notes - Home"
  ],
  [
    "Så fungerar det",
    "How it works"
  ],
  [
    "Integritet",
    "Privacy"
  ],
  [
    "Säkerhet",
    "Security"
  ],
  [
    "Frågor",
    "FAQ"
  ],
  [
    "Hem",
    "Home"
  ],
  [
    "Skapa anteckning",
    "Create a note"
  ],
  [
    "Omgivande bakgrund",
    "Background theme"
  ],
  [
    "Bakgrundsval",
    "Background choice"
  ],
  [
    "Ljust",
    "Light"
  ],
  [
    "Mörkt",
    "Dark"
  ],
  [
    "Huvudnavigation",
    "Main navigation"
  ],
  [
    "Sidfotsnavigation",
    "Footer navigation"
  ],
  [
    "Till toppen",
    "Back to top"
  ],
  [
    "Kontakt",
    "Contact"
  ],
  [
    "Meny",
    "Menu"
  ],
  [
    "Stäng meny",
    "Close menu"
  ],
  [
    "En anteckning.",
    "One note."
  ],
  [
    "En öppning.",
    "One opening."
  ],
  [
    "Skriv privat, dela länken. Mottagaren kan öppna anteckningen en gång – utan konto.",
    "Write privately, share the link. The recipient can open the note once – no account needed."
  ],
  [
    "Skapa engångsanteckning",
    "Create a one-time note"
  ],
  [
    "Rabbit/Notes, godkänd biljettvy",
    "Rabbit/Notes, approved ticket design"
  ],
  [
    "Rabbit/Notes biljett: skrivfält, giltighet, lösenordsval och knapp till vänster eller ovanför en tom resultatyta.",
    "Rabbit/Notes ticket: note field, validity, password option and button beside or above an empty result area."
  ],
  [
    "Vanliga frågor",
    "Frequently asked questions"
  ],
  [
    "Behövs ett konto?",
    "Do I need an account?"
  ],
  [
    "Nej. Mottagaren öppnar länken utan konto.",
    "No. The recipient opens the link without an account."
  ],
  [
    "Hur länge gäller länken?",
    "How long is the link valid?"
  ],
  [
    "Välj 1 h, 24 h, 7 d eller 30 d.",
    "Choose 1 h, 24 h, 7 d or 30 d."
  ],
  [
    "Kan jag återkalla?",
    "Can I revoke a note?"
  ],
  [
    "Ja, via en separat återkallelselänk. Den kan inte göra en redan läst anteckning oläst.",
    "Yes, using a separate revocation link. It cannot undo a note that has already been read."
  ],
  [
    "Kan anteckningen öppnas igen?",
    "Can the note be opened again?"
  ],
  [
    "Nej. Efter en lyckad öppning kan länken inte användas för att läsa den igen.",
    "No. After a successful opening, the link cannot be used to read it again."
  ],
  [
    "INTEGRITET",
    "PRIVACY"
  ],
  [
    "Skriven för privat delning.",
    "Designed for private sharing."
  ],
  [
    "Anteckningen krypteras i din webbläsare innan den skickas. Länken är till för en öppning.",
    "The note is encrypted in your browser before it is sent. The link is intended for one opening."
  ],
  [
    "Viktigt att veta",
    "Important to know"
  ],
  [
    "Engångsöppning hindrar inte mottagaren från att kopiera eller fotografera innehållet.",
    "One-time opening does not prevent the recipient from copying or photographing the content."
  ],
  [
    "Skriv. Dela. Öppna.",
    "Write. Share. Open."
  ],
  [
    "Skriv",
    "Write"
  ],
  [
    "Dela",
    "Share"
  ],
  [
    "Öppna",
    "Open"
  ],
  [
    "Skriv anteckningen och välj hur länge länken ska gälla.",
    "Write the note and choose how long the link should remain valid."
  ],
  [
    "Kopiera engångslänken och skicka den själv.",
    "Copy the one-time link and send it yourself."
  ],
  [
    "Mottagaren öppnar aktivt. Samma länk kan inte öppna anteckningen igen.",
    "The recipient actively opens the note. The same link cannot open it again."
  ],
  [
    "SÄKERHET / TRANSPARENS",
    "SECURITY / TRANSPARENCY"
  ],
  [
    "Säkerhet som går att undersöka.",
    "Security you can examine."
  ],
  [
    "Du ska inte behöva lita blint på våra påståenden. Här beskriver vi hur Rabbit/Notes skyddar din anteckning, vilka begränsningar som finns och hur du själv kan undersöka tekniken.",
    "You should not have to trust our claims blindly. Here we explain how Rabbit/Notes protects your note, what limitations exist and how you can examine the technology yourself."
  ],
  [
    "01. Kryptering i din webbläsare",
    "01. Encryption in your browser"
  ],
  [
    "Anteckningen krypteras på din enhet innan den skickas till servern. Avsikten är att servern ska hantera krypterad information i stället för läsbar meddelandetext. Mottagarens webbläsare ansvarar för dekrypteringen.",
    "The note is encrypted on your device before it is sent to the server. The aim is for the server to handle encrypted information rather than readable message text. The recipient's browser is responsible for decryption."
  ],
  [
    "02. Kryptografisk arkitektur",
    "02. Cryptographic architecture"
  ],
  [
    "Den fastställda tekniska designriktningen omfattar följande kryptografiska byggstenar:",
    "The agreed technical design includes the following cryptographic building blocks:"
  ],
  [
    "Autentiserad kryptering med 256-bitars nycklar. Skyddar innehållets konfidentialitet och integritet.",
    "Authenticated encryption with 256-bit keys. Protects the confidentiality and integrity of the content."
  ],
  [
    "Härledning av kryptografiska nycklar för separata användningsområden.",
    "Derivation of cryptographic keys for separate purposes."
  ],
  [
    "Lösenordsbaserad nyckelhärledning som gör varje lösenordsgissning mer beräkningskrävande.",
    "Password-based key derivation that makes each password guess more computationally expensive."
  ],
  [
    "Webbläsarens inbyggda kryptografiska gränssnitt.",
    "The browser's built-in cryptographic interface."
  ],
  [
    "Algoritmernas namn är inte i sig ett säkerhetsbevis. Den faktiska implementationen och nyckelhanteringen måste också granskas.",
    "The names of the algorithms are not proof of security by themselves. The actual implementation and key management must also be reviewed."
  ],
  [
    "03. Engångsöppning och återkallelse",
    "03. One-time opening and revocation"
  ],
  [
    "Anteckningen är avsedd för en enda lyckad öppning. En separat återkallelselänk kan användas för att göra en ännu inte öppnad anteckning otillgänglig. Engångsöppning förhindrar inte mottagaren från att kopiera eller fotografera innehållet.",
    "The note is intended for a single successful opening. A separate revocation link can make a note that has not yet been opened unavailable. One-time opening does not prevent the recipient from copying or photographing the content."
  ],
  [
    "04. Verifiera själv",
    "04. Verify for yourself"
  ],
  [
    "Följande demonstration använder webbläsarens Web Crypto API för att kryptera och dekryptera en exempeltext med AES-256-GCM. All bearbetning i demonstrationen sker lokalt.",
    "This demonstration uses the browser's Web Crypto API to encrypt and decrypt sample text with AES-256-GCM. All processing in the demonstration takes place locally."
  ],
  [
    "Exempeltext (endast påhittad testtext)",
    "Sample text (fictional test text only)"
  ],
  [
    "Detta är ett kryptografiskt test.",
    "This is a cryptographic test."
  ],
  [
    "Kryptera",
    "Encrypt"
  ],
  [
    "Dekryptera",
    "Decrypt"
  ],
  [
    "Manipulera data",
    "Tamper with data"
  ],
  [
    "Testa fel nyckel",
    "Test wrong key"
  ],
  [
    "Krypterad data",
    "Encrypted data"
  ],
  [
    "Inget test genomfört.",
    "No test performed."
  ],
  [
    "Testresultat",
    "Test result"
  ],
  [
    "Välj ett test för att börja.",
    "Select a test to begin."
  ],
  [
    "Demonstrationen verifierar egenskaper hos AES-GCM i din webbläsare. Den är inte ett bevis för hela tjänstens säkerhet och kör inte produktens fullständiga krypteringsprotokoll.",
    "The demonstration verifies properties of AES-GCM in your browser. It is not proof of the security of the entire service and does not run the product's full encryption protocol."
  ],
  [
    "05. Undersök den verkliga tjänsten",
    "05. Examine the actual service"
  ],
  [
    "Öppna utvecklarverktygen med F12 på datorn.",
    "Open the developer tools with F12 on your computer."
  ],
  [
    "Välj fliken Network eller Nätverk.",
    "Select the Network tab."
  ],
  [
    "Skapa en anteckning med en unik, påhittad testtext.",
    "Create a note with unique, fictional test text."
  ],
  [
    "Inspektera innehållet i anropen till servern. Kontrollera om testtexten förekommer i läsbar form.",
    "Inspect the contents of the requests to the server. Check whether the test text appears in readable form."
  ],
  [
    "Öppna engångslänken på en annan enhet. Försök sedan öppna samma länk igen.",
    "Open the one-time link on another device. Then try opening the same link again."
  ],
  [
    "Skapa ytterligare en testanteckning och återkalla den innan den öppnas. Kontrollera att mottagarlänken inte längre fungerar.",
    "Create another test note and revoke it before opening it. Check that the recipient link no longer works."
  ],
  [
    "En nätverkskontroll kan visa vad som skickas i de observerade anropen, men bevisar inte ensam att alla nycklar och uppgifter hanteras korrekt.",
    "A network inspection can show what is sent in the observed requests, but alone does not prove that all keys and data are handled correctly."
  ],
  [
    "Öppna tjänsten",
    "Open the service"
  ],
  [
    "06. Genomförda säkerhetstester",
    "06. Security testing performed"
  ],
  [
    "Projektet har genomfört interna säkerhetstester under utvecklingen. Verifierbara resultat för den aktuella versionen har ännu inte publicerats.",
    "The project has carried out internal security tests during development. Verifiable results for the current version have not yet been published."
  ],
  [
    "Dessa resultat gäller de versioner som testades. De är inte en oberoende revision eller en garanti för den aktuella driftsatta versionen. Fullständiga reproducerbara testunderlag är ännu inte publicerade här.",
    "These results apply to the versions tested. They are not an independent audit or a guarantee for the currently deployed version. Complete reproducible test materials have not yet been published here."
  ],
  [
    "07. Hotmodell och begränsningar",
    "07. Threat model and limitations"
  ],
  [
    "En komprometterad enhet eller webbläsare kan läsa information innan kryptering eller efter dekryptering.",
    "A compromised device or browser can read information before encryption or after decryption."
  ],
  [
    "En manipulerad webbklient kan äventyra krypteringen.",
    "A tampered web client can compromise encryption."
  ],
  [
    "Den som får tillgång till en oskyddad mottagarlänk kan försöka öppna anteckningen.",
    "Anyone with access to an unprotected recipient link can try to open the note."
  ],
  [
    "Svaga lösenord kan vara möjliga att gissa.",
    "Weak passwords may be guessable."
  ],
  [
    "Engångsöppning garanterar inte att mottagaren glömmer eller raderar innehållet.",
    "One-time opening does not guarantee that the recipient forgets or deletes the content."
  ],
  [
    "Ingen kryptografisk tjänst kan garantera absolut säkerhet.",
    "No cryptographic service can guarantee absolute security."
  ],
  [
    "08. Oberoende säkerhetsgranskning",
    "08. Independent security review"
  ],
  [
    "Ingen oberoende säkerhetsgranskning har gjorts ännu. Krypteringen sker i din webbläsare och går att kontrollera med demonstrationen och verifieringsguiden här på sidan. Tjänsten gör inga anspråk på extern certifiering.",
    "No independent security review has been done yet. The encryption happens in your browser and can be checked with the demonstration and verification guide on this page. The service makes no claim to external certification."
  ],
  [
    "Kryptering genomförd lokalt.",
    "Encryption completed locally."
  ],
  [
    "Kryptera exempeltexten först.",
    "Encrypt the sample text first."
  ],
  [
    "Dekrypterad text:",
    "Decrypted text:"
  ],
  [
    "OVÄNTAT: dekryptering lyckades.",
    "UNEXPECTED: decryption succeeded."
  ],
  [
    "Dekrypteringen misslyckades.",
    "Decryption failed."
  ],
  [
    "GODKÄNT: AES-GCM avvisade dekrypteringen.",
    "PASS: AES-GCM rejected decryption."
  ],
  [
    "Testet kunde inte slutföras:",
    "The test could not be completed:"
  ],
  [
    "Testfel:",
    "Test error:"
  ],
  [
    "ANTECKNING",
    "NOTE"
  ],
  [
    "ANTECKNING:",
    "NOTE:"
  ],
  [
    "GÄLLER EN ÖPPNING",
    "VALID FOR ONE OPENING"
  ],
  [
    "FÖRSEGLAD",
    "SEALED"
  ],
  [
    "Krypterad Privat Anteckning",
    "A private note"
  ],
  [
    "Den kan bara öppnas en gång via länken.",
    "It can only be opened once using the link."
  ],
  [
    "LÖSENORD",
    "PASSWORD"
  ],
  [
    "Lösenord",
    "Password"
  ],
  [
    "Ange lösenord",
    "Enter password"
  ],
  [
    "Öppna Krypterad Anteckning",
    "Open note"
  ],
  [
    "Öppnad anteckning",
    "Opened note"
  ],
  [
    "Kan inte öppnas igen.",
    "Cannot be opened again."
  ],
  [
    "Svara / Kryptera ny anteckning",
    "Reply / Encrypt new note"
  ],
  [
    "Anteckning",
    "Note"
  ],
  [
    "Skriv din anteckning…",
    "Write your note…"
  ],
  [
    "GILTIG",
    "VALID FOR"
  ],
  [
    "1 timme",
    "1 hour"
  ],
  [
    "24 timmar",
    "24 hours"
  ],
  [
    "7 dagar",
    "7 days"
  ],
  [
    "30 dagar",
    "30 days"
  ],
  [
    "Giltighet",
    "Validity"
  ],
  [
    "Valfritt",
    "Optional"
  ],
  [
    "12–256 tecken.",
    "12–256 characters."
  ],
  [
    "Skapa och kryptera engångslänk",
    "Create and encrypt one-time link"
  ],
  [
    "Engångslänken är klar",
    "Your one-time link is ready"
  ],
  [
    "Spara återkallelselänken nu. Den visas inte igen.",
    "Save the revocation link now. It will not be shown again."
  ],
  [
    "Kryptera ny anteckning",
    "Encrypt new note"
  ],
  [
    "Resultatyta",
    "Result area"
  ],
  [
    "ENGÅNGSLÄNK",
    "ONE-TIME LINK"
  ],
  [
    "Kopiera läslänk",
    "Copy read link"
  ],
  [
    "Kopiera länk",
    "Copy link"
  ],
  [
    "Återkallelselänk",
    "Revocation link"
  ],
  [
    "Kopiera återkallelselänk",
    "Copy revocation link"
  ],
  [
    "Max 10 000 tecken.",
    "Maximum 10,000 characters."
  ],
  [
    "10 000 tecken – gränsen är nådd.",
    "10,000 characters – limit reached."
  ],
  [
    "Skapar…",
    "Creating…"
  ],
  [
    "Webbläsaren stöder inte nödvändig kryptering.",
    "Your browser does not support the required encryption."
  ],
  [
    "Kontrollera texten (max 10 000 tecken).",
    "Check the text (maximum 10,000 characters)."
  ],
  [
    "Skriv en anteckning.",
    "Write a note."
  ],
  [
    "Kontrollera anteckningen och lösenordet.",
    "Check the note and password."
  ],
  [
    "Lösenordet måste innehålla 12–256 tecken.",
    "The password must contain 12–256 characters."
  ],
  [
    "Skapar",
    "Creating"
  ],
  [
    "Engångslänk skapad",
    "One-time link created"
  ],
  [
    "Skapandet kunde inte bekräftas. En anteckning kan ha skapats.",
    "Creation could not be confirmed. A note may have been created."
  ],
  [
    "Kopierar…",
    "Copying…"
  ],
  [
    "Krypterad länk kopierad",
    "Encrypted link copied"
  ],
  [
    "Kopierad",
    "Copied"
  ],
  [
    "Kopiera länken manuellt.",
    "Copy the link manually."
  ],
  [
    "Öppnar…",
    "Opening…"
  ],
  [
    "ÖPPNAD",
    "OPENED"
  ],
  [
    "OTILLGÄNGLIG",
    "UNAVAILABLE"
  ],
  [
    "Anteckningen är inte tillgänglig.",
    "The note is unavailable."
  ],
  [
    "Webbläsaren stöds inte",
    "Browser not supported"
  ],
  [
    "Anteckningen kunde inte öppnas.",
    "The note could not be opened."
  ],
  [
    "Lösenord krävs",
    "Password required"
  ],
  [
    "Anslutningen bröts. Anteckningen kan redan ha förbrukats.",
    "The connection was interrupted. The note may already have been consumed."
  ],
  [
    "Öppningen kunde inte bekräftas. Anteckningen kan redan ha förbrukats.",
    "Opening could not be confirmed. The note may already have been consumed."
  ],
  [
    "Anteckningen kunde inte verifieras. Den kan redan ha förbrukats.",
    "The note could not be verified. It may already have been consumed."
  ],
  [
    "Använd en webbläsare med stöd för säker kryptografi.",
    "Use a browser that supports secure cryptography."
  ],
  [
    "Du kan försöka igen.",
    "You can try again."
  ],
  [
    "Försök igen senare.",
    "Try again later."
  ],
  [
    "Otillgänglig",
    "Unavailable"
  ],
  [
    "Redo",
    "Ready"
  ],
  [
    "Ofullständig länk",
    "Incomplete link"
  ],
  [
    "Öppnar",
    "Opening"
  ],
  [
    "Otillgänglig eller fel lösenord",
    "Unavailable or incorrect password"
  ],
  [
    "Tillfälligt spärrad",
    "Temporarily blocked"
  ],
  [
    "Kunde inte bekräfta öppningen",
    "Could not confirm opening"
  ],
  [
    "Öppnad",
    "Opened"
  ],
  [
    "ÅTERKALLELSE",
    "REVOCATION"
  ],
  [
    "Återkalla anteckning?",
    "Revoke note?"
  ],
  [
    "Om anteckningen ännu kan öppnas gör återkallelsen länken obrukbar.",
    "If the note can still be opened, revoking it makes the link unusable."
  ],
  [
    "Ja, återkalla",
    "Yes, revoke"
  ],
  [
    "Avbryt",
    "Cancel"
  ],
  [
    "Återkallelse bekräftad",
    "Revocation confirmed"
  ],
  [
    "Länken är inte tillgänglig.",
    "The link is unavailable."
  ],
  [
    "Återkallar…",
    "Revoking…"
  ],
  [
    "Återkallar",
    "Revoking"
  ],
  [
    "Om länken är giltig och anteckningen fortfarande är tillgänglig kan den inte längre öppnas.",
    "If the link is valid and the note is still available, it can no longer be opened."
  ],
  [
    "Begäran kunde inte bekräftas. Du kan försöka igen.",
    "The request could not be confirmed. You can try again."
  ],
  [
    "Du har fått ett krypterat meddelande",
    "You have received an encrypted message"
  ],
  [
    "Öppna din privata engångsanteckning via Rabbit/Notes. Meddelandet kan endast öppnas en gång.",
    "Open your private one-time note via Rabbit/Notes. The message can only be opened once."
  ]
];
  // RN-LANG-02: explicit link locale and late-mounted UI.
  pairs.push(['Språk','Language'],['Svenska','Swedish'],['Kopiera manuellt.','Copy manually.']);
  // RN-META-03: approved page titles and the app question.
  pairs.push(['Skicka lösenord säkert | Rabbit Notes','Send passwords securely | Rabbit Notes'],['Så fungerar krypterade engångslänkar | Rabbit Notes','How encrypted one-time links work | Rabbit Notes'],['Integritet och datalagring | Rabbit Notes','Privacy and data storage | Rabbit Notes'],['Kryptering och säkerhet | Rabbit Notes','Encryption and security | Rabbit Notes'],['Vanliga frågor om engångslänkar | Rabbit Notes','Frequently asked questions about one-time links | Rabbit Notes'],['Kommer Rabbit Notes som app?','Will Rabbit Notes be available as an app?'],['Ja, en iOS-app är under utveckling.','Yes, an iOS app is in development.']);
  // RN-COPY-AGAIN / RN-SR-H1: late-mounted create-view strings.
  pairs.push(['Kopiera länken igen','Copy link again'],['Skapa krypterad engångsanteckning','Create an encrypted one-time note'],['Spara återkallelselänken nu – kopiera den med knappen. Den visas inte igen.','Save the revocation link now – copy it with the button. It will not be shown again.'],['Länken kunde inte kopieras. Markera och kopiera den manuellt.','The link could not be copied. Select and copy it manually.']);
  // RN-SHARE-01: localized feedback only; note and URL values remain untouched.
  pairs.push(['Delning kunde inte öppnas.','Could not open sharing.'],['Delningsfönstret blockerades. Öppna appen och klistra in länken.','Sharing window was blocked. Open the app and paste the link.']);
  const en = new Map(pairs), sv = new Map(pairs.map(([a,b]) => [b,a]));
  let lang = 'sv';
  try { if (localStorage.getItem('rn-lang') === 'en') lang = 'en'; } catch {}
  const linkLanguage = /^\/(sv|en)\/(n|r)$/.exec(location.pathname)?.[1];
  if (linkLanguage) { lang = linkLanguage; try { localStorage.setItem('rn-lang',lang); } catch {} }
  // RN-EN-06A: the five information pages exist in both languages as separate URLs, so the
  // language buttons navigate there instead of translating in place. The page's own path
  // decides its language; /create, /n and /r keep the stored-preference behaviour.
  const pagePair = new Map([['/','/en/'],['/sa-fungerar-det','/en/how-it-works'],
    ['/integritet','/en/privacy'],['/sakerhet','/en/security'],['/fragor','/en/faq'],
    ['/alternativ','/en/alternatives'],['/alternativ/privnote','/en/alternatives/privnote'],
    ['/guider/skicka-losenord-sakert','/en/guides/share-passwords-securely']]);
  const svByEn = new Map([...pagePair].map(([a,b]) => [b,a]));
  const here = location.pathname;
  const pageLanguage = pagePair.has(here) ? 'sv' : svByEn.has(here) ? 'en' : null;
  if (pageLanguage) { lang = pageLanguage; try { localStorage.setItem('rn-lang',lang); } catch {} }
  document.documentElement.lang = lang;
  const durations = [['1 timme','1 hour'],['24 timmar','24 hours'],['7 dagar','7 days'],['30 dagar','30 days']];
  function localize(raw) {
    const value = raw.trim();
    if (!value) return raw;
    let next = (lang === 'en' ? en : sv).get(value);
    if (next === undefined) {
      for (const [a,b] of durations) {
        if (value === 'Giltig i '+a+'.' || value === 'Giltig i '+b+'.' || value === 'Valid for '+b+'.') {
          next = lang === 'en' ? 'Valid for '+b+'.' : 'Giltig i '+a+'.'; break;
        }
      }
    }
    if (next === undefined) {
      const countdown = /^(?:Försök igen om cirka (\d+) sekunder\.|Try again in about (\d+) seconds\.)$/.exec(value);
      if (countdown) { const n = countdown[1] || countdown[2]; next = lang === 'en' ? 'Try again in about '+n+' seconds.' : 'Försök igen om cirka '+n+' sekunder.'; }
    }
    if (next === undefined || next === value) return raw;
    return raw.replace(value, () => next);
  }
  // Only UI strings are read. Private note text, link fields, passwords, and
  // the laboratory payload are deliberately outside the text traversal.
  const skipText = 'textarea,input,pre,script,style,svg,#note,#rn-note-id,#sec-input,#sec-cipher,#sec-result,.rn-lang-group';
  function translate(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      const value = localize(root.data); if (value !== root.data) root.data = value;
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    if (root.matches('.rn-lang-group')) return;
    for (const attr of ['aria-label','alt','placeholder','title']) {
      if (!root.hasAttribute(attr)) continue;
      const prev = root.getAttribute(attr), next = localize(prev);
      if (prev !== next) root.setAttribute(attr,next);
    }
    if (root.matches(skipText)) return;
    for (const child of root.childNodes) translate(child);
  }
  function refreshLab() {
    for (const el of document.querySelectorAll('#sec-result > .rn-lab-status,#sec-cipher > .rn-lab-status')) translate(el);
    // Initial UI only; never translate decrypted payload or ciphertext.
    for (const [id,initial] of [['sec-result','Välj ett test för att börja.'],['sec-cipher','Inget test genomfört.']]) {
      const el = document.getElementById(id);
      if (!el || el.childElementCount) continue;
      if (el.textContent === initial || el.textContent === en.get(initial)) {
        const value = localize(el.textContent); if (value !== el.textContent) el.textContent = value;
      }
    }
  }
  function refresh() {
    document.documentElement.lang = lang;
    const title = document.querySelector('title'); if (title) translate(title);
    translate(document.body);
    refreshLab();
    for (const group of document.querySelectorAll('.rn-lang-group')) {
      group.setAttribute('aria-label',lang === 'en' ? 'Language' : 'Språk');
      for (const button of group.querySelectorAll('[data-rn-lang]')) {
        button.setAttribute('aria-pressed',String(button.dataset.rnLang === lang));
      }
    }
  }
  function init() {
    const group = document.querySelector('.rn-lang-group');
    if (!group) return;
    const sample = document.getElementById('sec-input'); let sampleEdited = false;
    if (sample) sample.addEventListener('input', () => { sampleEdited = true; });
    function updateSample() {
      if (sample && !sampleEdited) sample.value = lang === 'en' ? 'This is a cryptographic test.' : 'Detta är ett kryptografiskt test.';
    }
    // RN-STATS-8A: counter ping only. No identifier, no cookie, nothing about the note.
    const rnEvent=function(namn){try{void fetch('/api/v1/event',{method:'POST',keepalive:true,cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({v:1,e:namn})}).catch(function(){});}catch(e){}};
    for (const button of group.querySelectorAll('[data-rn-lang]')) button.addEventListener('click', () => {
      rnEvent('lang_switch');
      const next = button.dataset.rnLang;
      if (next !== 'sv' && next !== 'en') return;
      // RN-EN-06A: on a paired information page, go to the other language's page.
      if (pageLanguage) {
        if (next === pageLanguage) return;
        const target = next === 'en' ? pagePair.get(here) : svByEn.get(here);
        if (target) {
          try { localStorage.setItem('rn-lang',next); } catch {}
          location.assign(target); return;
        }
      }
      lang = next;
      try { localStorage.setItem('rn-lang',lang); } catch {}
      refresh(); updateSample();
      document.dispatchEvent(new Event('rn-language-change'));
    });
    // Only observe known UI status nodes, never message or link contents.
    const selectors = '#status,#field-error,#valid-summary,#reader-title,#reader-label,#reader-detail,#open,#create,#copy-again,#copy-revoke,#revoke,#revoke-title,.rn-menu-toggle';
    const observed = new WeakSet();
    const observer = new MutationObserver(records => {
      const roots = new Set();
      for (const record of records) {
        const target = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
        const root = target?.closest(selectors); if (root) roots.add(root);
      }
      for (const root of roots) translate(root);
    });
    function bind() {
      for (const root of document.querySelectorAll(selectors)) if (!observed.has(root)) {
        observed.add(root); observer.observe(root,{childList:true,subtree:true,characterData:true});
      }
      refresh();
    }
    // A Preact mount may happen after a classic deferred script. Observe only
    // direct children of the app shell, not its private descendant content.
    const app = document.getElementById('app');
    if (app) new MutationObserver(bind).observe(app,{childList:true});
    const lab = document.getElementById('sec-result');
    if (lab) new MutationObserver(refreshLab).observe(lab,{childList:true});
    bind(); updateSample();
    // Rebind after all module scripts have executed, including cached pages.
    window.addEventListener('load',bind,{once:true});
    window.addEventListener('pageshow',bind);
  }
  let initialized = false;
  if (document.readyState !== 'complete') {
    document.addEventListener('DOMContentLoaded',()=>{if(!initialized){initialized=true;init();}},{once:true});
    // If DOMContentLoaded has already happened, load is still a safe fallback.
    window.addEventListener('load',()=>{if(!initialized){initialized=true;init();}},{once:true});
  } else { initialized=true;init(); }
})();

/* RN-DESIGN-2.0 STICKERS AND HAPTICS */
;(function(art){const ns='http://www.w3.org/2000/svg';let last=-Infinity;function pulse(pattern=10){try{const tear=Array.isArray(pattern);if(document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||typeof navigator.vibrate!=='function'||(!tear&&performance.now()-last<220))return;last=performance.now();navigator.vibrate(tear?pattern:10);}catch{}}document.addEventListener('click',e=>{if(!e.isTrusted||!(e.target instanceof Element))return;const el=e.target.closest('button,a.primary,a.secondary,a.security-cta,a.header-create');if(el&&!el.matches(':disabled,[aria-disabled=true],#create,#open,#revoke,#copy-read,#copy-revoke')&&el.getAttribute('aria-pressed')!=='true')pulse();},true);document.addEventListener('change',e=>{if(e.isTrusted&&e.target instanceof Element&&e.target.matches('input[type=radio],input[type=checkbox],select'))pulse();});document.addEventListener('rn-confirmed-action',pulse);document.addEventListener('rn-ticket-tear',()=>pulse([8,24,10,20,14]));function put(host,key){if(!host||host.querySelector(':scope > .rn-sticker'))return;const svg=document.createElementNS(ns,'svg');for(const [k,v] of Object.entries({viewBox:'0 0 68 68',stroke:'#171916','stroke-width':'2.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'rn-sticker rn-sticker-'+key}))svg.setAttribute(k,v);for(const [tag,attrs] of art[key]){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));svg.append(n);}host.prepend(svg);}function decorate(){put(document.querySelector('.reader .summary'),'envelope');put(document.querySelector('.revoke .summary'),'revoke');put(document.querySelector('.security-content h1'),'shield');put(document.querySelector('.privacy-main h2'),'lock');const steps=document.querySelectorAll('.steps li');['document','link','opened'].forEach((key,i)=>put(steps[i],key));}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',decorate,{once:true});else decorate();const app=document.getElementById('app');if(app){const observer=new MutationObserver(decorate);observer.observe(app,{childList:true,subtree:true});}})({"lock":[["path",{"d":"M18 29V19a14 14 0 0 1 28 0v10","fill":"#BAA2EF"}],["rect",{"x":10,"y":25,"width":44,"height":32,"rx":9,"fill":"#32E642"}],["circle",{"cx":32,"cy":38,"r":4,"fill":"#171916"}],["path",{"d":"M32 40v9","fill":"none"}]],"envelope":[["rect",{"x":5,"y":13,"width":54,"height":39,"rx":7,"fill":"#FFFEFA"}],["path",{"d":"M6 17 32 37 58 17M6 50l18-18m34 18L40 32","fill":"none"}],["rect",{"x":24,"y":30,"width":19,"height":19,"rx":5,"fill":"#32E642"}]],"document":[["path",{"d":"M14 5h25l14 14v39H14Q7 58 7 51V12Q7 5 14 5Z","fill":"#FFD84D"}],["path",{"d":"M39 5v15h14M19 30h23M19 39h23M19 48h16","fill":"none"}]],"shield":[["path",{"d":"M32 5 57 16v19Q57 49 32 60 7 49 7 35V16Z","fill":"#72C9F0"}],["path",{"d":"m19 32 9 10 18-21","fill":"none","stroke-width":5}]],"clock":[["circle",{"cx":32,"cy":32,"r":26,"fill":"#FFD84D"}],["path",{"d":"M32 16v17l12 8","fill":"none","stroke-width":4}]],"link":[["path",{"d":"M25 14 35 5Q47-1 57 11T54 32L42 43Q31 51 21 41","fill":"#BAA2EF"}],["path",{"d":"M39 50 29 59Q17 65 7 53T10 32L22 21Q33 13 43 23","fill":"#BAA2EF"}],["path",{"d":"M24 40 40 24","fill":"none","stroke-width":5}]],"opened":[["rect",{"x":10,"y":5,"width":44,"height":54,"rx":6,"fill":"#FFFEFA"}],["path",{"d":"M20 19h24M20 29h24M20 39h12","fill":"none"}],["circle",{"cx":47,"cy":47,"r":13,"fill":"#32E642"}],["path",{"d":"m40 47 5 5 9-11","fill":"none"}]],"revoke":[["rect",{"x":12,"y":5,"width":40,"height":54,"rx":5,"fill":"#FF8585"}],["path",{"d":"M21 19h22M21 28h22M20 37l24 17m0-17L20 54","fill":"none"}]]});
