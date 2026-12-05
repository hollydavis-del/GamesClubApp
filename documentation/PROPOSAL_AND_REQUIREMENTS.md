# Combined PDF Text


---

# Project Proposal Final

_Source file: ProjectProposalFinal.pdf_


## Page 1


This project will serve as an inventory and checkout service for the DSU Games Club to
make the resources owned by the club centrally organized and accessible for members and
officers. Centralization is the key issue this project intends to solve. Currently, the club does not
have a uniform means of checking out games to members, and the inventory is kept in an Excel
spreadsheet. Being able to more accurately and consistently track who checks out games and
when will allow us to keep better track of our inventory and pinpoint causes of damage. At the
moment, games are just requested from and approved by a Games Club Officer.
The target audience for this project are Games Club officers and members who want to
utilize the Games Club Inventory and resources. As per the COMPASS assignment, our group
consists of Alexis Hammer Holly Davis, Rainbow Martin, and Mikaila Fluth.
Our group will complete Project Boardwalk. Through this project, we would like to
create a web application for use by officers and members of the Games Club. Members of the
club will be able to check availability of the board games and submit a form to request the
checkout of a game. Officers will be able to view and change the listed games, approve checkout
requests, and view checkout history. Once a request is approved or denied, an email will be sent
out to the member who requested it to inform them. On the day of checkout, they will receive
another email as a reminder to return the game. Thus, this project must have a UI for officers,
and a separate one for members with differing permissions.
In addition to creating the project itself, we will need to create extensive documentation
listing the process, explaining the code, instructions on how to use the web application, and
upkeep suggestions or reminders so this resource can be maintained when we are gone. This may
also allow officers later on to create a Discord Bot to talk to our server and allow members easier
access to checking inventory.
Our biggest source of trouble will be finding a way to host this database free of charge
and consistently. We would like this resource to be used for years to come, so we would like to
ensure that the database is hosted reliably. Additionally, the web application may itself be an
expenditure as for members to easily access the database, the UI will need to be hosted on the
internet. We will work with Jason Jenkins and Chad Compton to discuss the feasibility of hosting
this database server. Thus far, our best idea is to reach out to DSU ITS or look into Azure
Student.



---

# Boardwalk Requirements

_Source file: BoardwalkRequirements.pdf_


## Page 1


Must
- Intuitive front end to promote actual use and upkeep
- Encrypt checkout history and officer and advisor logins
- Have three roles: Officer, Member, Advisor
- Officers and Advisors can view the checkout history of
games
- Have a checkout form for members to fill out to request a
game
- Includes name, game (from drop-down), reason for
checkout, checkout date and time, return date and
time, and DSU email
- Include the Games Club disclaimer about damages
- Have a check-in form for members to fill out to return a
game
- Includes time of return, an optional space for a
damage report, an optional space for additional
comment
- Allow for multiple games to be checked out in one request
- Officers and Advisors can view and update inventory
- Modify damages, add new games, delete lost games
- Officers and Advisors can approve or deny checkout requests
via a pending checkout page
- Following approval or denial, an email is sent to the
member to let them know the status of their checkout
- If a request is denied, a reason is entered and
documented
- Advisors are able to modify officer accounts (login,
delete/create, etc.)
- Officer and advisor accounts are linked to DSU email
- All inventory information is entered into MongoDB
- Each entry includes title, category, player count,
condition, and availability
Should
- Email reminders for officers to check in with members on a
board game return date
- Email reminder for members on a check in date as a reminder
- Email officers to inform them of a new checkout request for
quick approval
- Allow members to fill out a form to request a game for
Games Club to purchase



## Page 2


- Store in a similar manner as the checkout history:
officers and advisors can view
- If a purchase is approved or placed, allow the officer
to “approve” the request. This should send an email to
the member that requested the game.
- Form should include: Name, board game name, amazon
link, member email.
- Maintain history of inventory changes (what changed and by
who)
- Allow sorting of checkout history by member email, new
damage, occasion, and/or game name
Could
- Sort game inventory by type, name, number of players,
availability, newest
- Keep a separate list of members/emails associated with
damage
- Add banner to display officers’ favorite games
- Require during the setup of officer accounts
- Add banner to announce newly acquired games
Won’t
- Require members to setup an account and log in
User Stories
As an officer, I want to track board game damage so we can hold
members accountable.
As an Advisor, I want to manage officer accounts so the
transition of officers from year to year is seamless.



## Page 3


Use Case Descriptions
Use Case Name: Member Checkout ID: 01 Importance: High
Primary Actor: User (member) Use Case Type: System Use Case
Stakeholders: Officers, Advisors, Members
Brief Description: Games Club Member views the club inventory then fills out checkout form.
Trigger: Member submits checkout form Type: External / Temporal
Relationships: Member and Officer/Advisor (for approval) ???
Normal Flow of Events:
1. Member accesses web application
2. Member accesses tab from home page to view inventory
3. Member accesses checkout form from inventory page
4. Member fills out checkout form
a. Type-in “Name”
b. Drop-down “Game Title”
c. Type-in “Occasion for Checkout”
d. Type-in “Time of Checkout”
e. Type-in “Time of Return”
f. Type-in “DSU Email”
5. Officers receive an email to inform them of a new checkout request
6. An officer accesses, then logs in to the web application
7. The officer navigates to the pending checkout page
8. The officer approves the checkout request
9. The member receives an email informing them of their checkout approval
10. Three hours prior to the return time, the member receives a reminder email
11. The member returns the game and completes the check-in form
12. Upon receipt of the check-in form, the checkout is autonomously marked as complete
13. End use case
Subflows: ???
Alternate Flows:
2. The checkout form is accessed from the home page
9. The member receives an email informing them of a denied checkout
11. If the check-in form is not completed, an email is sent to officers for follow-up



## Page 4


Use Case Name: Game Addition ID: 02 Importance: High
Primary Actor: Officer/Advisor Use Case Type: System Use Case
Stakeholders: Games Club officers, advisors and members
Brief Description: An officer adds a new board game to the inventory list through the manage
inventory page
Trigger: Officer Type: External / Temporal
Relationships: ???
Normal Flow of Events:
1. Officer accesses web application
2. Officer logs in using DSU email
3. Officer navigates to inventory page and clicks option to manage
4. Officer fills out labeled spaces for:
a. Game title
b. Category
c. Player count
d. Condition
5. Upon submission, the game is automatically marked as available
6. End use case
Subflows: ???
Alternate Flows:
5a. The web application marks the added game as “new” with a tag on the inventory page
5b. The web application adds the game to the “new games” banner
5c. The web application autonomously removes tag and placement in banner at the
conclusion of the semester.
5d. Return to 6.



## Page 5


Use Case Name: Officer Tracks Damage ID: 03 Importance: Medium
Primary Actor: Officer/Advisor Use Case Type: Business Use Case
Stakeholders: Games Club officers and advisors
Brief Description: An officer notices a game has undocumented damage so they investigate
using the resources in the web application.
Trigger: Officer inquiry Type: External / Temporal
Relationships: ???
Normal Flow of Events:
1. Externally, an officer notes undocumented damage to a game
2. The officer updates the inventory page to display the new damage
3. The officer logs in the the web application
4. The officer navigates to the checkout history page and sorts by game title
5. The officer notes no new damage reports but locates a recent checkout and
associated email
6. Externally, the officer follows up with the member via email to confirm source of
damage and issue fee if necessary
Subflows: ???
Alternate Flows:

