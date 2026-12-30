title: Cybersecurity
group: Computers
level: High school
blurb: How attacks work, how to protect yourself, and how defenders think.

# Security basics
> What are we protecting, and from whom?
## Confidentiality, integrity, availability | name which security goal an attack breaks
Security has three classic goals. Confidentiality means that only the right people can read information. Integrity means that it is accurate and has not been secretly changed. Availability means that it is there when needed. Together they are called the CIA triad.

Leaked messages break confidentiality. A changed grade breaks integrity. A flooded website that will not load breaks availability. A threat is something that could cause harm, a vulnerability is a weakness, and risk combines how likely harm is with how bad it would be. No system is perfectly safe, so defenders spend their effort on the biggest risks.
## Who attacks, and why | match attackers with their motives
Attackers differ. Criminals want money, and cause much of the everyday harm. Governments spy or disrupt. Hacktivists want attention for a cause. Insiders already have access, and may be angry or simply careless.

Hackers are not all criminals. Ethical hackers, also called penetration testers, are hired to find weaknesses and report them. The difference is permission. Testing a system you do not own without clear permission is illegal in most countries, even if you mean well. To practice, use your own computer or sites built for learning, and read the rules first.
## Defense in depth | combine several layers of protection
Any single defense can fail, so use several. A school might have locked server rooms, a firewall, updated software, separate accounts, backups and trained staff. An attacker who gets past one layer meets the next.

Least privilege means giving each person and program only the access it needs. Then a stolen student account cannot change grades. Zero trust takes this further by checking every request, even from inside the network. Defenders also plan for failure: they keep logs, watch for unusual activity and practice how to recover.

# Protecting accounts
> Passwords, tricks and second checks.
## Strong sign-ins | make an account much harder to steal
Attackers rarely guess by hand. They try lists of leaked passwords on other sites, which is called credential stuffing. That is why reusing a password is so risky. Length helps most, so a few random words beat a short jumble. A password manager can create and remember a different one for every site.

Multi-factor authentication asks for two kinds of proof: something you know, something you have or something you are. A code from an app is stronger than one sent by text message. Passkeys and security keys are stronger still, because they work only on the real site.
## Phishing and social engineering | spot a fake message
Social engineering tricks people instead of computers. Phishing uses messages that pretend to be from someone you trust. Common signs are urgency, threats, prizes, unexpected attachments and requests for a code or a password. Good spelling does not prove that a message is real, especially now that AI can write smoothly.

Check the real address, not the display name. In a web address, the part that matters is just before the first single slash: school.example.com belongs to example.com, while example.com.login-help.net belongs to login-help.net. If in doubt, contact the person or company in a way you already know. No real help desk needs your one-time code.
## How sites store passwords | explain hashing and salting
A careful site never stores your actual password. It stores a hash, the output of a one-way function. When you sign in, it hashes what you typed and compares. A small change in the input gives a completely different hash.

If two people have the same password, plain hashes would match, and attackers could prepare tables of common ones. A salt is a random value added to each password before hashing, so equal passwords get different hashes. Good password hashes, such as Argon2 and bcrypt, are slow on purpose, which makes guessing expensive. A site that can email you your old password is storing it badly.

# Networks and secrets
> How data travels, and how it is hidden.
## Encryption | compare symmetric and public-key encryption
Encryption scrambles data so that only someone with the right key can read it. In symmetric encryption, the same key locks and unlocks. It is fast, but both sides need the key first. In public-key encryption, each person has a pair. Anyone can lock a message with the public key, and only the matching private key opens it.

HTTPS uses both: public-key methods to prove who the server is and agree on a key, then fast symmetric encryption for the page. The padlock means that the connection is private. It does not mean that the site is honest, since scammers use HTTPS too. End-to-end encryption means that not even the service in the middle can read a message.
## Networks and firewalls | explain how a firewall protects a network
Data crosses a network in small packets. Each has a source and destination address, and a port number that points to a service, such as 443 for HTTPS. A firewall allows or blocks packets by rules. A safe default is to block everything from outside that was not asked for.

On public Wi-Fi, HTTPS protects the content of your traffic. A virtual private network, or VPN, encrypts traffic between you and the VPN company, which can then see where you go instead of the Wi-Fi owner. It does not stop phishing or malware. At home, change the router's default password and keep its software updated.
## Malware and ransomware | describe how malware spreads and how to limit it
Malware is harmful software. A virus attaches to files and spreads when they are opened. A worm spreads by itself across networks. A Trojan pretends to be something useful. Spyware watches you. Ransomware locks files and demands payment, and often threatens to publish them as well.

Updates close the holes that malware uses, so install them promptly. Get apps from official stores. Keep backups using the 3-2-1 idea: three copies, on two kinds of storage, with one somewhere else. At least one should be disconnected, because ransomware attacks any backup it can reach. Test that you can restore from it.

# Thinking like a defender
> Finding weaknesses, responding and working in the field.
## Weaknesses in software | explain why input must never be trusted
Many weaknesses come from trusting input. If a program pastes what a user types straight into a database command, the user can add commands of their own. This is called SQL injection. The fix is to send the command and the data separately, with parameterized queries.

```python
# Unsafe: the text becomes part of the command
db.execute("SELECT * FROM users WHERE name = '" + name + "'")
# Safe: the text is only ever treated as data
db.execute("SELECT * FROM users WHERE name = ?", (name,))
```

Cross-site scripting is similar, but the untrusted text runs as code in another visitor's browser. The general rule is to check input, and to treat it as data everywhere.
## Responding to an incident | order the steps of a response
When something goes wrong, a plan beats panic. Teams prepare in advance, then detect and analyze what happened, contain it so it cannot spread, remove the cause, recover, and write down what they learned.

If your own account is stolen, use a clean device. Change the password, sign out all other sessions and turn on multi-factor authentication. Check that your recovery email and forwarding rules were not changed. Change the password anywhere you reused it, and warn your contacts. If money or threats are involved, tell a trusted adult, contact the bank and report it. You did not cause the crime by being fooled.
## Ethics, privacy and careers | judge whether an action is responsible
Good security respects people. Responsible disclosure means privately telling an organization about a weakness and giving it time to fix it before you say anything in public. Some companies run bug bounty programs that pay for reports within written rules.

Privacy is part of security. Collecting less data means less can leak. Before posting or installing something, ask who can see it, how long it lasts and whether an app really needs your location or contacts. Careers include analyst, penetration tester, engineer, investigator and policy expert. Writing clearly matters in all of them, because defenders must explain risks to people who do not work in computing.
