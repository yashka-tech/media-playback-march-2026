# Web App Integration Guide

This guide explains how to connect and use the Socket Service from your web application.

## Prerequisites

1. **Get a JWT Token**: You need a valid JWT token to connect to the socket service.
   - Option 1: Use the dummy login endpoint: `POST /auth/login`
   - Option 2: Use a JWT token from your backend service

## Step 1: Get Authentication Token

### Using Dummy Login Endpoint

```javascript
// Get a token from the dummy login endpoint
const response = await fetch('http://localhost:4000/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    platform: 'web', // or 'android', 'ios', or any string
  }),
});

const { accessToken } = await response.json();
console.log('Token:', accessToken);
```

### Using Backend Service Token

If your backend service issues JWTs, use that token directly.

## Step 2: Connect to Socket Service

### Using Socket.IO Client (Recommended)

```javascript
import { io } from 'socket.io-client';

// Replace with your socket service URL
const SOCKET_URL = 'http://localhost:4000';

// Connect with JWT token
const socket = io(SOCKET_URL, {
  auth: {
    token: accessToken, // JWT token from Step 1
  },
  query: {
    // Optional metadata (not used for auth, only for metadata)
    nameId: 'user-display-name', // Optional
    platform: 'web', // Optional, will override JWT platform if provided
  },
  transports: ['websocket', 'polling'], // Enable both transports
});

// Connection event handlers
socket.on('connect', () => {
  console.log('Connected to socket service!');
  console.log('Socket ID:', socket.id);
});

socket.on('disconnect', () => {
  console.log('Disconnected from socket service');
});

socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
});
```

## Step 3: Listen for Connected Sockets List

The service **automatically broadcasts** the list of all connected sockets whenever:

- A new device connects
- A device disconnects

You just need to listen for this event:

```javascript
socket.on('connectedSockets', (socketsList) => {
  console.log('Connected sockets:', socketsList);
  // socketsList format:
  // [
  //   { id: 'userId1', platform: 'web', nameId: 'User 1' },
  //   { id: 'userId2', platform: 'android', nameId: 'User 2' },
  //   ...
  // ]

  // Update your UI with the list of connected users
  updateConnectedUsersList(socketsList);
});
```

**Note:** This event is automatically emitted on every connect/disconnect, so you'll always have an up-to-date list of connected users.

## Step 4: Send Messages

Send messages to specific recipients using their **nameId** (the nameId you passed during connection):

```javascript
// Send a message to one or more recipients
socket.emit('send-message', {
  recipients: ['nameId1', 'nameId2'], // Array of recipient nameIds (not userIds!)
  data: 'Hello, this is my message!', // Can be string, object, or any data type
});

// Example with object data:
socket.emit('send-message', {
  recipients: ['nameId1', 'nameId2'],
  data: {
    type: 'text',
    content: 'Hello!',
    timestamp: Date.now(),
  },
});

// The service will:
// 1. Map nameIds to userIds
// 2. Validate that recipients are connected
// 3. Check orgId restrictions (if applicable)
// 4. Deliver the message to valid recipients
```

**Important:**

- Use `nameId` values (from the `nameId` query parameter during connection) in the `recipients` array
- The `data` field can be any type: string, object, number, etc.

## Step 5: Receive Messages

Listen for incoming messages:

```javascript
socket.on('receive-message', (message) => {
  console.log('Received message:', message);
  // message format:
  // {
  //   recipients: ['nameId1', 'nameId2', 'yourNameId'],
  //   sender: 'senderNameId',
  //   data: 'Hello, this is my message!' // or any data type
  // }

  // Display the message in your UI
  displayMessage(message);
});
```

**Note:** The `recipients` array contains `nameId` values, and `sender` is also a `nameId`.

## Complete Example

Here's a complete React example:

```javascript
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

function ChatApp() {
  const [socket, setSocket] = useState(null);
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [token, setToken] = useState(null);

  // Step 1: Get token on component mount
  useEffect(() => {
    async function getToken() {
      const response = await fetch('http://localhost:4000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: 'web' }),
      });
      const { accessToken } = await response.json();
      setToken(accessToken);
    }
    getToken();
  }, []);

  // Step 2: Connect to socket when token is available
  useEffect(() => {
    if (!token) return;

    const newSocket = io('http://localhost:4000', {
      auth: { token },
      query: {
        nameId: 'My Display Name',
        platform: 'web',
      },
    });

    // Connection handlers
    newSocket.on('connect', () => {
      console.log('Connected!');
    });

    // Step 3: Listen for connected sockets
    newSocket.on('connectedSockets', (socketsList) => {
      setConnectedUsers(socketsList);
    });

    // Step 5: Listen for messages
    newSocket.on('receive-message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.close();
    };
  }, [token]);

  // Step 4: Send message function
  const sendMessage = (recipients, data) => {
    if (socket) {
      socket.emit('send-message', { recipients, data });
    }
  };

  return (
    <div>
      <h2>Connected Users: {connectedUsers.length}</h2>
      <ul>
        {connectedUsers.map((user) => (
          <li key={user.id}>
            {user.nameId || user.id} ({user.platform})
          </li>
        ))}
      </ul>

      <div>
        <h3>Messages</h3>
        {messages.map((msg, idx) => (
          <div key={idx}>
            <strong>{msg.sender}:</strong>{' '}
            {typeof msg.data === 'string' ? msg.data : JSON.stringify(msg.data)}
          </div>
        ))}
      </div>

      <button
        onClick={() =>
          sendMessage(
            connectedUsers
              .filter((u) => u.nameId !== 'My Display Name')
              .map((u) => u.nameId || u.id),
            'Hello everyone!',
          )
        }
      >
        Send to All
      </button>
    </div>
  );
}

export default ChatApp;
```

## Event Summary

### Client → Server Events

- **`send-message`**: Send a message to recipients using their nameIds
  ```javascript
  socket.emit('send-message', {
    recipients: ['nameId1', 'nameId2'], // Use nameIds, not userIds!
    data: 'Your message here', // Can be string, object, or any data type
  });
  ```

### Server → Client Events

- **`connectedSockets`**: List of all connected sockets (automatically emitted on connect/disconnect)

  ```javascript
  socket.on('connectedSockets', (socketsList) => {
    // socketsList: [{ id, platform, nameId }, ...]
    // Automatically received whenever someone connects or disconnects
  });
  ```

- **`receive-message`**: Incoming message from another user
  ```javascript
  socket.on('receive-message', (message) => {
    // message: { recipients: [nameIds], sender: nameId, data: any }
  });
  ```

## Important Notes

1. **JWT Authentication**: You must provide a valid JWT token to connect. The token must contain:
   - `sub`: User ID (required)
   - `platform`: Platform identifier (required)
   - `orgId`: Organization ID (optional)
   - `role`: User role (optional)

2. **Room Names**: The service uses the `userId` (from JWT `sub` claim) as the room name. Users join their own room automatically.

3. **Recipients**: Use `nameId` values (from the `nameId` query parameter during connection) in the `recipients` array when sending messages. The service will automatically map nameIds to userIds internally.

4. **Recipient Validation**: Only messages to currently connected users will be delivered. Offline recipients are ignored.

5. **Organization Restrictions**: If both sender and recipient have `orgId`, they must match for the message to be delivered.

6. **Query Parameters**: `nameId` and `platform` in query parameters are metadata only and don't affect authentication. The `nameId` is used for message routing (recipients array).

## Troubleshooting

### Connection Fails

- Verify your JWT token is valid and not expired
- Check that the socket service is running on the correct port
- Ensure CORS is properly configured (default allows all origins)

### Messages Not Received

- Verify the recipient is connected (check `connectedSockets` event)
- Check that recipient `userId` matches exactly
- Verify orgId restrictions if applicable

### Token Issues

- Make sure JWT_SECRET matches between your backend and socket service
- Check token expiration time
- Verify token payload contains required claims (`sub`, `platform`)
