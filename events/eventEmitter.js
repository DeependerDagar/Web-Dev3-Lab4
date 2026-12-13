const EventEmitter = require("events");

// Shared application EventEmitter instance for decoupling event logs from controllers
const appEvents = new EventEmitter();

function formatTime() {
  return new Date().toISOString();
}

// Register listeners for all application activity events
appEvents.on("userRegistered", (data) => {
  console.log(
    `[EVENT ${formatTime()}] userRegistered -> User "${data.username}" (${data.email}) registered with role "${data.role}".`
  );
});

appEvents.on("userLoggedIn", (data) => {
  console.log(
    `[EVENT ${formatTime()}] userLoggedIn -> User "${data.username}" (${data.email}) logged in.`
  );
});

appEvents.on("noteCreated", (data) => {
  console.log(
    `[EVENT ${formatTime()}] noteCreated -> Note "${data.title}" (ID: ${data.noteId}) created by user ${data.ownerId}.`
  );
});

appEvents.on("noteUpdated", (data) => {
  console.log(
    `[EVENT ${formatTime()}] noteUpdated -> Note (ID: ${data.noteId}) updated by user ${data.ownerId}.`
  );
});

appEvents.on("noteDeleted", (data) => {
  console.log(
    `[EVENT ${formatTime()}] noteDeleted -> Note (ID: ${data.noteId}) deleted by user ${data.ownerId}.`
  );
});

appEvents.on("chatMessageSent", (data) => {
  console.log(
    `[EVENT ${formatTime()}] chatMessageSent -> [${data.room}] ${data.username}: "${data.message}"`
  );
});

module.exports = appEvents;
