const jwt = require("jsonwebtoken");
const appEvents = require("../events/eventEmitter");

const DEFAULT_ROOM = "general";

/**
 * Extract JWT from socket handshake auth object or Authorization header.
 */
function extractSocketToken(socket) {
  const authToken = socket.handshake.auth && socket.handshake.auth.token;
  if (authToken && typeof authToken === "string") {
    return authToken.startsWith("Bearer ") ? authToken.slice(7) : authToken;
  }

  const headerToken =
    socket.handshake.headers && socket.handshake.headers.authorization;
  if (headerToken && typeof headerToken === "string" && headerToken.startsWith("Bearer ")) {
    return headerToken.slice(7);
  }

  return null;
}

/**
 * Configure Socket.IO authentication and real-time chat events.
 */
function initializeChatSocket(io) {
  // Verify JWT before allowing a socket connection
  io.use((socket, next) => {
    const token = extractSocketToken(socket);
    if (!token) {
      return next(new Error("Unauthorized: No token provided."));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = {
        id: decoded.id,
        username: decoded.username,
        email: decoded.email,
        role: decoded.role,
      };
      return next();
    } catch (error) {
      return next(new Error("Unauthorized: Invalid or expired token."));
    }
  });

  io.on("connection", (socket) => {
    console.log(
      `[SOCKET] User connected: ${socket.user.username} (Socket ID: ${socket.id})`
    );

    // Join the requested chat room (defaults to "general")
    socket.on("joinRoom", (roomName) => {
      try {
        const room =
          typeof roomName === "string" && roomName.trim()
            ? roomName.trim()
            : DEFAULT_ROOM;

        socket.join(room);
        console.log(`[SOCKET] ${socket.user.username} joined room "${room}"`);

        // Notify everyone in the room that a user joined
        io.to(room).emit("receiveMessage", {
          username: "System",
          room,
          message: `${socket.user.username} joined the room.`,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        console.error("[SOCKET] Error in joinRoom:", error.message);
        socket.emit("socketError", { message: "Failed to join room." });
      }
    });

    // Receive a chat message from a client and broadcast it to the room
    socket.on("sendMessage", (data) => {
      try {
        const room =
          data && typeof data.room === "string" && data.room.trim()
            ? data.room.trim()
            : DEFAULT_ROOM;

        const rawMessage =
          typeof data === "string" ? data : data && data.message;

        if (typeof rawMessage !== "string" || !rawMessage.trim()) {
          socket.emit("socketError", { message: "Message cannot be empty." });
          return;
        }

        const cleanMessage = rawMessage.trim();
        const payload = {
          username: socket.user.username,
          userId: socket.user.id,
          room,
          message: cleanMessage,
          timestamp: new Date().toISOString(),
        };

        io.to(room).emit("receiveMessage", payload);

        appEvents.emit("chatMessageSent", {
          username: socket.user.username,
          room,
          message: cleanMessage,
        });
      } catch (error) {
        console.error("[SOCKET] Error in sendMessage:", error.message);
        socket.emit("socketError", { message: "Failed to send message." });
      }
    });

    socket.on("error", (error) => {
      console.error(
        `[SOCKET] Socket error for ${socket.user.username}:`,
        error.message
      );
    });

    socket.on("disconnect", (reason) => {
      console.log(
        `[SOCKET] User disconnected: ${socket.user.username} (Socket ID: ${socket.id}, Reason: ${reason})`
      );
    });
  });
}

module.exports = initializeChatSocket;
