# HelpHive

Students at Manipal University Jaipur book one-to-one sessions with seniors who have already been through the same exams, clubs and placements.

<!-- Add this once the site is live: **Live site:** https://your-address -->

## What it does

- **Find a senior** by goal, topic, price or rating
- **Book a time** from the senior's real free hours over the next two weeks
- **Accept or decline** requests, with a Google Meet link passed through HelpHive
- **Session room** for each booking, with the student's question, shared notes and things to do
- **Reviews** only from students who really met the senior, and a record of who turns up

## Built with

React 19, Vite, Express 5, MongoDB Atlas, Mongoose and plain CSS.

## Problems it solves

**Two students booking the same time.** Checking "is this free?" and then saving leaves a gap where both can get a yes. HelpHive uses a unique index on the senior and the start time, so MongoDB itself refuses the second booking.

**One person accepts while the other cancels.** The check and the change happen in a single `findOneAndUpdate`, so only the first one counts.

**People trying to change what they shouldn't.** The price, the rating and who owns a page are always worked out on the server, never taken from the browser. Passwords are stored as bcrypt hashes, and the login token sits in an httpOnly cookie that scripts can't read.

## Run it on your computer

You need Node.js and a MongoDB database.

```bash
# Backend, on port 5001
cd backend
npm install
cp .env.example .env    # then fill in MONGODB_URI and JWT_SECRET
npm run seed            # adds six sample seniors
npm run dev

# Website, on port 5173, in a second terminal
npm install
npm run dev
```

## Where things are

| Folder | What's inside |
|---|---|
| `src/pages` | One folder for each page |
| `src/api` | Every call to the backend |
| `backend/src/routes` | The API's addresses |
| `backend/src/controllers` | What each address does |
| `backend/src/models` | The shape of the data and its rules |
