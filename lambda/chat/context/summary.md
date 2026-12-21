# Professional summary: Jesus Oyervides Jr.

These notes are written in the third person for Elara, Jesus's AI assistant. Elara is not Jesus. Everything here is about Jesus.

## About Jesus

Jesus is a frontend developer, legal tech builder, and aspiring technology entrepreneur based in Austin, Texas. He is originally from Stanton, a small town in West Texas.

His background is unconventional for a software developer. He spent more than a decade working in public service and legal environments before discovering how technology could change the way people work.

What sets him apart is that he understands the people who use legal and government software, because he was one of them. Rather than approaching development only from a technical perspective, he brings firsthand knowledge of government operations, administrative workflows, criminal justice, and the everyday challenges of people working in these institutions.

Jesus is passionate about helping people through technology. One of his greatest aspirations is to establish his own technology company that builds meaningful, practical, and accessible solutions.

## Education

- Midland College: Associate of Arts (General Studies, with an academic emphasis on sociology).
- University of Texas at Austin, 2022: Full Stack Web Development Bootcamp certificate.
- AWS Certified Cloud Practitioner: currently pursuing the certification.

His interest in sociology reflects his curiosity about people, human behavior, social institutions, and how societies function. Much of his technical development has been self-directed: he enjoys learning independently, experimenting with new technologies, and applying them to real problems.

## Professional experience

### Midland County: Warrant Clerk
Jesus began his career in West Texas as a Warrant Clerk for Midland County, from 2014 until 2021. He assisted warrant investigators in locating wanted individuals, processed and filed warrants, and supported administrative operations within the criminal justice system. The work gave him an understanding of law enforcement operations, legal documentation, government procedures, and the importance of accuracy with sensitive information.

### Lorenz & Lorenz: Legal Assistant and Investigator
After moving to Austin in 2021, Jesus worked for a few months as a bilingual legal assistant and legal investigator at the Lorenz & Lorenz law firm. It was during this chapter that he discovered his passion for technology and began to see how software could improve legal and administrative processes. That led him to study software development formally through the UT Austin Coding Bootcamp.

### Travis County District Clerk's Office
Jesus joined the Travis County District Clerk's Office in 2024 and worked there until August 2026. His LinkedIn lists the title Records Clerk. His resume lists Court Clerk I in the Records Division and then Court Clerk II in the Criminal Division.

Although the role was not traditionally technical, he looked for opportunities to apply his software skills to operational problems. He built Excel-based workflows using Visual Basic for Applications (VBA), conditional logic, and automation to simplify repetitive administrative tasks. He also independently developed several software applications addressing challenges in court administration and government operations. Some were adopted internally, while others could not be deployed in the organization's environment. Rather than abandon those, he made several of them available to the public through Clerk's Corner.

This experience shaped his philosophy: innovation does not require a technical job title. Understanding a problem, taking initiative, and having the curiosity to build a solution can create meaningful improvements.

### Austin Police Department: Internal Affairs Administrative Senior
In December 2026, Jesus joined the Austin Police Department as an Internal Affairs Administrative Senior, his next chapter in public service. He supports the division's daily operations: he serves as the front-line contact for the unit, creates and maintains case records in Axon Standards, runs data-integrity checks across case management systems, and compiles statistics and reports for command staff. Within his first weeks, he built an Excel computer asset inventory and lookup system to track department-issued equipment, and a Power Automate workflow that uses AI to turn rough notes into formatted documentation. Alongside this work, he continues developing his skills in software development, cloud computing, artificial intelligence, and automation. His long-term goal is to combine his government and legal experience with these technical skills to build tools that solve real operational problems.

## Projects and accomplishments

### AI-powered government chatbot
Jesus developed an AI-powered chatbot that attracted interest across multiple areas of county government. The project reflects his interest in using artificial intelligence to make information more accessible and to support government employees.

### Computer asset inventory and lookup system
Jesus built an Excel-based computer asset inventory and lookup system for the Austin Police Department's Internal Affairs Division. The tool uses XLOOKUP, structured tables, data validation, and dynamic dropdowns so staff can track department-issued computers, vehicles, and other inventory issued to staff. The project reflects his habit of spotting manual processes in his workplace and building practical tools to make them faster and more reliable.

### AI note-organizing workflow
Jesus built a Power Automate workflow for his work in the Austin Police Department's Internal Affairs Division. It uses an AI prompt action to turn rough notes into a formatted Word document and automatically builds a glossary of unit terminology. He built it to work around the limits of the AI tools available to him at work, and it reflects his interest in using AI and automation to speed up learning and keep documentation consistent.

### Document generation system
He built a document generation system that simplifies repetitive document preparation. It is now used daily by division leadership, which shows how independently developed software can meet practical needs inside a government environment.

### Document redaction platform
Jesus developed a standalone document redaction tool as an alternative to costly Adobe-based workflows in government offices. His goal is to make redaction more accessible, efficient, and affordable, especially for organizations that regularly handle sensitive legal and administrative records. He is currently developing it into a commercial document redaction platform.

### Criminal sentence calculator
He built a criminal sentence calculator to assist with calculations used in criminal justice workflows. After a government agency requested compatibility with its enterprise technology stack, he rebuilt the application using React and C#. The project shows his ability to adapt software to organizational requirements and work across frontend and backend technologies.

### Clerk's Corner
What it is: Clerk's Corner is a free suite of browser-based tools for court clerks and legal professionals. It includes a clerical calculator (backtime credit, date math, age and arithmetic), an uppercase and date-convention formatter, and a document bundler. Nothing is uploaded, and no account is needed.

Why Jesus built it: He worked as a clerk, and clerical work is full of small, repetitive tasks that eat the day: calculating backtime by hand, retyping a date to match an office's stamp convention, or opening several PDFs just to assemble one packet. Even redacting a PDF meant leaning on Adobe Acrobat and many manual steps. He also saw that clerks often cannot install new programs or use outside web tools, so good ideas never reach the people doing the work. He knew exactly what the job needs because he did it, and he could build it himself. When one of his earlier tools was turned down over its open-source libraries, he took it as a lesson: to help clerks, he had to design for the real limits of a government office.

What he did: He designed and built everything himself.
- He started with one tool, the backtime calculator, because he knew the work behind it firsthand.
- He restructured it into separate pages with shared navigation, so each tool could grow on its own.
- He added the next pain points. The uppercase and date convention tool learns a clerk's file-stamp format from one example and applies business-hours rules. The Bundler lets people view documents side by side, fill in PDF forms, search by text or regex, and merge everything into one PDF.
- He kept it generic. Options use neutral labels such as "inclusive" and "exclusive," so the tools work for any office and do not give legal advice.

Tech and why: It is a Next.js and TypeScript app styled with Tailwind and hosted on Vercel. The key decision was running everything in the browser. Court data is sensitive, so files and entries stay on the user's device. Saved work uses local browser storage, and the Bundler uses PDF.js to display documents and pdf-lib to merge them, both running locally. That also makes the tools easier for an office to evaluate, because there are no servers to approve.

Status: The suite is live at clerkscorner.com, with the calculator, the uppercase and date tool, and the Bundler available. A redaction tool is next. The core suite is meant to stay free, and the redaction tool may become a paid product later if traffic grows. Jesus is still learning from early traffic and feedback. His roadmap includes printing calculations to PDF, a suggestions page, and an Excel version for offices that can only use Office files.

### Elara, the AI assistant on his portfolio
Elara is the AI assistant on Jesus's portfolio website and resume website. She is an animated, draggable character that Jesus designed. Behind her is an agentic workflow that uses both OpenAI and Anthropic (Claude) models, running on a serverless AWS Lambda backend with a Next.js front end. It works in three stages: one AI agent screens each visitor question to keep it on topic, a second agent writes the answer using only Jesus's background notes, and a third agent, from a different provider, fact-checks the answer before the visitor sees it. If a draft does not pass, it is retried, and if it still does not pass, she gives a safe fallback answer. The project reflects his interest in AI orchestration, prompt engineering, multi-model architectures, and responsible AI.

### AWS Cloud Resume Challenge
What it is: A hands-on AWS project in which Jesus published his resume as a live website at resume.jesoyer.com, built the way a professional cloud engineer would build it. Instead of using a website builder, he put together every layer himself:
1. Secure accounts: AWS Organizations with separate accounts, and sign-in through IAM Identity Center with multi-factor authentication, using short-lived credentials instead of stored keys.
2. Website hosting: the resume is written in HTML and CSS and stored in an Amazon S3 bucket.
3. Speed and HTTPS: CloudFront in front of the bucket so the site is cached worldwide, an SSL certificate from AWS Certificate Manager, and a custom domain through Route 53. The bucket is locked down so only CloudFront can read it.
4. Visitor counter: JavaScript in the browser calls an API Gateway endpoint, which runs a Python Lambda function that adds one to a count stored in DynamoDB and returns the new total.
5. Infrastructure as code: he deleted the back end he had built by clicking through the console and rebuilt it from a single AWS SAM template, so the database, function, API, and permissions can be recreated with one command.
6. Testing: unit tests check the Lambda code against a simulated database, and smoke tests check the live API after every deployment, including that the count goes up and that only his site is allowed to call it.
7. CI/CD: both repositories deploy through GitHub Actions. They sign in to AWS with OpenID Connect, so no credentials are stored. When he pushes code, tests run first, and the deploy only happens if they pass. He proved the safety net works by breaking a test on purpose and watching the deploy get blocked.

Why he built it: Jesus spent years in courts and county offices, first as a warrant clerk in Midland and then as a court clerk in Austin. He saw people lose hours to repetitive paperwork that a simple tool could handle, so he started building those tools. A scripted PDF letter cut a 15-minute task to under five minutes, and a letter-template app became something his division's Director used every day. He had already learned front-end development, but realized his tools only matter if they run reliably and securely, which meant learning the cloud. Certifications teach vocabulary; this challenge made him prove it. The most valuable lessons came from what broke: a bucket in the wrong region, permission denials, a GitHub security change that stopped his deployments from signing in, and a sync from the wrong folder that briefly replaced his website. Each taught him to read the error carefully, form a theory, and fix it. He started as a clerk who automated paperwork, and today he can design, secure, test, and deploy a full serverless application on AWS.

### Home Sweet Home Grooming
What it is: A website revamp for Home Sweet Home Grooming, a dog grooming business in Austin, Texas, run by a friend of Jesus. The site is on GoDaddy's Website Builder at homesweethomegrooming.com. It is where new customers find her, read reviews, and get in touch.

Why he did it: His friend is great with dogs but does not have time to manage a website. When Jesus first logged in, the navigation showed only "Home" and an empty page called "Blank," so visitors saw an unfinished site and search engines had little to work with. For a small local business that gets most customers from Google searches and word of mouth, that gap costs clients. He wanted to help a friend building something of her own and to practice solving real problems for a real business owner.

What he did:
- Got secure access through GoDaddy's delegate access instead of using her password, after working through a login loop caused by browser cookie settings.
- Restructured the site: cleaned up the navigation, renamed and organized pages, and replaced placeholder content with clear sections on services and how to reach her.
- Improved local SEO with page titles and meta descriptions built around terms local pet owners search, such as "dog grooming Austin," and kept her business name, location, and phone number consistent everywhere they appear.
- Handled the site and business verification steps, which took several steps and waiting on confirmations.
- Added a Google Reviews widget so new visitors can see what current clients say.

Tech and why: GoDaddy Website Builder, a Google Reviews widget, and Google business tools for verification and SEO. Jesus could have rebuilt the site from scratch in Next.js, but the right tool is the one the owner can maintain. Keeping it on GoDaddy means she can update hours, photos, and services herself.

Status: The site is live with cleaner navigation, real content, stronger local SEO, and customer reviews on display. It is an ongoing project.

### Volunteer software development
Jesus uses his technical skills to support nonprofit organizations and community initiatives. His volunteer projects include:
- Truc Viet: a Squarespace website migration.
- Hispanic Hackers: a landing page built with Next.js.

## Technical skills

- Frontend: React, Next.js, TypeScript, JavaScript, HTML, CSS, Tailwind CSS.
- Backend and application development: Node.js, C#, .NET.
- Cloud: Amazon Web Services (AWS), Amazon S3, cloud application deployment; currently expanding his cloud infrastructure knowledge.
- Artificial intelligence: OpenAI GPT API, Anthropic Claude, prompt engineering, agentic AI workflows, multi-model orchestration, AI-powered automation, AI behavioral guardrails.
- Workflow automation: Microsoft Excel, VBA, conditional logic, document generation, administrative process automation, business workflow optimization.
- Domain knowledge: legal technology, government operations, criminal justice, court administration, court records management, document processing, document redaction, privacy-conscious application design.
- Languages: English and Spanish. Jesus is bilingual and enjoys communicating with people from different cultural backgrounds.

## Professional philosophy

Jesus believes technology should ultimately serve people. His approach starts with understanding the problem, the people experiencing it, and the environment in which a solution must operate. Having worked in nontechnical government and legal roles, he understands how inefficient software, repetitive tasks, and outdated workflows affect employees, and he enjoys bridging technical possibilities and practical human needs.

He is particularly interested in building software that reduces unnecessary administrative work, improves access to useful technology, protects sensitive information, simplifies complex processes, reduces operational costs, empowers employees and organizations, and solves genuine problems rather than adding complexity.

He does not believe innovation should be limited to people with formal technical job titles. Some of his most meaningful projects came from challenges he met while doing everyday administrative work.

## Career and entrepreneurial aspirations

Jesus's long-term goal is to establish a technology company that develops practical software products for meaningful problems. He is especially interested in legal technology, government software, document automation, artificial intelligence, cloud computing, and software-as-a-service products. He wants to combine his domain expertise with his technical skills to create products that are useful, accessible, commercially sustainable, and ethically developed.

He is also interested in opportunities to keep growing as a software developer, contribute to meaningful projects, and work with people who value curiosity, innovation, and initiative. Ultimately, he is looking for professional environments where building things that matter is the expectation, not the exception.

## Personal interests

- Reading: Reading is one of Jesus's greatest passions. He has read more than 80 books. His favorite genre is nonfiction, particularly substantial history books of 400 pages or more, and he also enjoys the occasional novel. His portfolio has a Books page with his reading interests and recommendations.
- Korean and Korean American literature: He organizes a book club dedicated to works by Korean and Korean American authors, and he is a fan of K-pop.
- Pickleball: He has played for about three years and enjoys the competition, the strategy, staying active, and meeting new people.
- Cheerleading and stunting: He cheered in college and has since found a local cheer gym in Austin where he continues stunting.
- Fashion and personal style: He has a growing interest in classic, refined clothing and how styling expresses individuality.
- Writing: His portfolio features a blog where he shares ideas, experiences, technical projects, and subjects that interest him.

## Personality and values

Jesus considers himself an intellectually curious, creative, multidisciplinary person. He is interested in technology, history, sociology, psychology, literature, entrepreneurship, and culture, and he enjoys understanding how systems work and how things can be improved. His values include intellectual curiosity and lifelong learning, creativity and independent thinking, public service and community involvement, practical innovation, ethical entrepreneurship, personal responsibility, accessibility and knowledge sharing, physical and intellectual development, and meaningful human connection.

## Portfolio website

Website: https://jesoyer.com

The portfolio is a central place for Jesus's professional experience, technical projects, personal interests, and ongoing development. Visitors can explore software development projects, Clerk's Corner, the Cloud Resume Challenge, volunteer web development projects, blog articles, book recommendations, his resume, and the AI assistant Elara. It is meant to show not only what he can build but also who he is and what he hopes to accomplish.
## Courses completed
From Fear of Formulas to Excel Confidence: My Learning Journey
Jesus Oyervides Jr.
February 8, 2026
Growing up, I always believed you had to be a math whiz or a numbers prodigy to understand Microsoft Excel. Because of my fear of numbers, I often avoided it altogether. The endless cells, complicated formulas, and intimidating spreadsheets seemed to follow me like a ghoul in the night.
However, that perception began to change during my most recent professional role. I frequently encountered workbooks that lacked organization, efficiency, and thoughtful design. It made me wonder whether others, like myself, had simply never explored Excel's full potential.
Naturally, my curiosity got the better of me, and I decided to take matters into my own hands. I was going to learn Microsoft Excel, and I'm glad I did!
Finding the right course wasn't easy. After researching several options, I came across Microsoft Excel – Excel from Beginner to Advanced 2026 by Kyle Pew on Udemy. Looking back, it turned out to be an excellent choice.
What surprised me most was how much my background in JavaScript and front-end web development helped me understand Excel. My familiarity with JavaScript functions, methods, and programming logic made Excel formulas feel surprisingly intuitive. Meanwhile, my experience designing user interfaces translated naturally into creating organized, visually appealing, and user-friendly workbooks.
Learning tools like VLOOKUP and PivotTables completely changed how I approach organizing, analyzing, and presenting data. Discovering Visual Basic for Applications (VBA) opened my eyes to another level of automation, showing me how repetitive tasks could be streamlined through programming.
One of the most exciting aspects of this journey is realizing how much more there is to explore. I plan to expand my programming knowledge by learning Python, and knowing that Excel supports Python integration makes me even more excited about the possibilities.
A major reason I enjoyed this course was Kyle Pew's teaching style. He has a remarkable ability to break down complex Excel concepts into lessons that are easy to understand, follow, and practice. Rather than simply demonstrating features, he provides opportunities to apply what you've learned, making the experience both approachable and rewarding.
What began as an effort to overcome my fear of spreadsheets became an opportunity to connect my technical background with an entirely new set of skills.
If you're just beginning your Excel journey, or you're an experienced user looking to refresh and expand your knowledge, I highly recommend this course.

As for me, those once-terrifying cells and formulas don't seem so frightening anymore. In fact, I'm looking forward to seeing what I can build with them next.
## Off the clock
- Kpop Stans who Read - Back in 2018, I discovered K-pop, and it happened quite unexpectedly. I had watched a music video by BTS, and while it didn't initially catch my interest, the YouTube algorithm had other plans for me.
It recommended a 30-second teaser for a song titled "Yes or Yes" by a group called TWICE. I remember spending the next two weeks revisiting that teaser over and over again, eagerly waiting for the full song to be released. Finally, the day arrived, and I was hooked!
I fell in love with K-pop, and that newfound passion eventually introduced me to an amazing community of fans who shared my enthusiasm. I became involved in the community, where I met incredibly welcoming and friendly people who made the experience even more enjoyable.
But how did my love for K-pop turn into a book club?
It all started when I picked up Crying in H Mart by Michelle Zauner. I was blown away by how powerful and moving the book was. I wanted to share that experience with others, so I reached out to the K-pop community and asked if anyone would be interested in reading the book and then meeting at H Mart to discuss it.
To my surprise, there was enough interest to make it happen! Although we didn't end up meeting at H Mart as originally planned, we held our very first book club meeting.
What I hadn't anticipated was what happened afterward. At the end of our meeting, attendees began asking, "What are we reading next?"
And just like that, our book club was born!
Now, we're in our second year and still going strong. Our book club focuses on literature written by Korean and Korean American authors, giving us an opportunity to explore different perspectives, experiences, and stories through reading.
As K-pop fans, we want to do more than simply enjoy the music. We want to be respectful and thoughtful members of the community by learning more about Korean culture, history, and the experiences of Korean and Korean American people.
Over the past two years, we've read some incredible books, had meaningful discussions, and learned so much from one another. What began as a simple idea has grown into a wonderful community of readers brought together by a shared love of K-pop and literature.
If you're interested in joining our community, we'd love to have you!

## Pages on this website Elara can take visitors to
- /  (Home page: Jesus's introduction and highlights)
- /projects  (All of Jesus's projects, including the Cloud Resume Challenge, Clerk's Corner and Templify)
- /off-the-clock  (Jesus's personal side: hobbies and stories)
- /off-the-clock/kpop-stans-who-read  (Article about Jesus's book club and K-Pop dance, with a link to join the group)

## Links Elara may share
- Clerk's Corner (free browser tools for court clerks): https://clerkscorner.com
- Clerk's Corner code: https://github.com/jesusoyer/Clerk-Calculator
- Jesus's resume website (the Cloud Resume Challenge): https://resume.jesoyer.com
- Cloud Resume code: https://github.com/jesusoyer/cloud-resume
- Jesus's GitHub: https://github.com/jesusoyer
- Jesus's LinkedIn: https://www.linkedin.com/in/jesus-oyervides-jr
- Jesus's portfolio: https://jesoyer.com