---
title: 'AT Protocol'
date: 2026-12-27
intro: It stands for "Authenticated Transfer Protocol" but what does that even mean?
author:
  name: 'Adam Dehnel'
  handle: arsdehnel.com
---

I originally was going to have one single Mom Test for the entirety of the [AT Protocol](https://atproto.com) (pronounced "at proto") but have since come to realize how insanely complex that would be.  Breaking them down is going to make them much more manageable for me as an author and you as a reader!  After deciding to break it down I figured my first subject should be the protocol itself.  It's a little daunting to think about the entirety of the protocol for a single test but also kind of freeing to know I'm going to have to keep it high-level enough to fit in one test.  

### Explanation

#### Textbook definition

The definition from [atproto.com](https://atproto.com/guides/glossary#at-protocol) seems to be clearly aimed at developers or at least more technical users:

> The AT Protocol stands for "Authenticated Transfer Protocol," and is frequently shortened to "atproto." The name is in reference to the fact that all user-data is signed by the authoring users, which makes it possible to broadcast the data through many services and prove it's real without having to speak directly to the originating server.

> The name is also a play on the "@" symbol, aka the "at" symbol, since atproto is designed for social systems.

While there isn't really anything _wrong_ with this definition I'm not sure my mom is going to read that and get how it works. Not to mention her missing what makes it different than anything that came before it.  Using big scary words like "protocol", "authenticated", and even "signed" immediately takes us out of the realm of terms most people use in their daily lives.  

So let's bring it down to a more friendly level.  The key of that definition, to me, is "user-data is signed by the authoring users" so we will focus on that.  

#### Standard app data ownership and trust

To understand what makes atproto different and exciting we need to understand a little bit about how most modern day apps are built.  While this is an incredible oversimplification most of the apps you use today could be boiled down to follow an architecture that looks something like this:

![Standard app architecture](./standard-app-architecture.png)

Honestly, it's a well-trodden path and works very well for the goals of most of those apps.  The user gets either an app or a website (or both) to interact with, the code that runs on the servers manages that data and stores it in a database owned by, and built for, the app. That database holds all the data for all users and the users trust that the app will manage, secure, and use their data in a "good" way (each user likely having their own definition of "good").  It's relatively straightforward to create, manage, scale, and extend as needed for the product being sold.  

#### User-data ownership and trust

So then comparing that oversimplication with an oversimplification of the pattern atproto apps follow we see it changes the trust pattern in an important way.

![ATProtocol app architecture](./atproto-app-architecture.png)

The differences shown here is where the "user-data is signed by the authoring users" line from the textbook definition comes into play.  When a user creates data through an atproto app their data is written back to their Personal Data Server that _they_ have control and ownership over.  Certainly the app also pulls some or all of this data in and uses it for their own functionality and as part of the user experience for the creating user as well as other users of the platform.  But the user _owns their own data_ and ultimately has control over it which might seem small but kind of changes everything. 

#### Looking forward

Perhaps the suggestion that this "changes everything" sounds too dramatic and that is because it probably is too dramatic.  But it opens up some important concepts we will try to cover in future Mom Tests.

- **Preventing app lock-in:** if the data is controlled by the user then they aren't beholden to the whims of any corporation's CEO or product roadmap
- **Data ownership:** keeping your own data private and out of the hands of "evil" corporations is much more approachable if you already hold the data

### Grades

<SubjectGrades />

### Reflection

I'm so excited about many aspects of atproto and I get all the technical nerdy stuff that makes it so much different it is hard to boil that down to a small little intro like this.  I wrote this explanation probably 8 times and kept having to trim it down and rephrase things to keep it from being a two-thousand word essay.  I'm happy with where this landed but it's so high-level it is a little hard for me to just let it be.

### Related

#### Related Tests

More tests to come for sure but none are posted yet. 

#### Related Materials

- [ATProto.com](https://atproto.com/)
- [A Social Filesystem](https://overreacted.io/a-social-filesystem/) by Dan Abramov