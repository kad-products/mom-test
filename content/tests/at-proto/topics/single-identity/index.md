---
title: Single Identity
short: You're just always you... everywhere.
order: 1
---

### Dr Seuss to the rescue

"A person is a person no matter how small" -- Dr. Seuss

---

This quote certainly reminds me of childhood but I have a much more direct connection to this quote from my first (and best) boss.  We built custom systems for our clients and often if a particular user worked for more than one "brand" of our clients we created two separate user records for them.  For instance, "Susie @ Old Navy" and "Susie @ Banana Republic" ended up to be two `users` in our system (those are two brands within the Gap, Inc parent company in case you didn't know).  But, as it turns out, Susie is an actual human and trying to explain to Susie that we had her as two people made her very confused. 

![Susie's situation](/topics/single-identity/susie-original.png "Diagram of Gap companies and the technical implementation of their sites for Susie's use case")

So that great boss just kept repeating this Dr. Seuss line at us until we figured out a way to make cleaner for Susie and all the personnel using our sites.  Through the new system architecture Susie did indeed end up with just one account and honestly it simplified things for us as much as for her. 

![Susie's situation](/topics/single-identity/susie-single.png "Diagram of Gap companies and the technical implementation of their sites for Susie's use case")

However, if you look across the internet today, all of us (including Susie) have dozens and dozens of accounts.

![Internet current](/topics/single-identity/internet-current.png "Diagram of the current situation on the internet showing all the different accounts everyone has")

But what if we didn't?

### Single Identity

Part of the goal with AT Proto is the idea of one identity that you carry with you _everywhere on the internet_. Rather than "creating an account" in each application Susie (and the rest of us) use throughout her day, what if she could just say "Hey I'm Susie" and all of those apps were able to verify she was, in fact, Susie?  And then just... moved on?  

![Internet with DIDs](/topics/single-identity/internet-dids.png "Diagram of the internet services if they were built on the AT protocol and users had a single identity")

That is, to me, one of the cornerstones of the shift in the internet that the AT Protocol is trying to get us to see.  

Seem too good to be true?  It isn't. It is here and being used by millions of people every day.
