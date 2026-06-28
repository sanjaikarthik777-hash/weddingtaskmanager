import { Server, Socket } from 'socket.io';

interface ActiveUser {
  socketId: string;
  userId: string;
  name: string;
  role: string;
}

export function setupSockets(io: Server) {
  let onlineUsers: ActiveUser[] = [];

  console.log('⚡ Socket.io initialised.');

  io.on('connection', (socket: Socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join wedding planning room
    socket.on('join-wedding', (userData: { userId: string; name: string; role: string }) => {
      // Remove previous registrations for this socket if any
      onlineUsers = onlineUsers.filter((u) => u.socketId !== socket.id);
      
      const newUser: ActiveUser = {
        socketId: socket.id,
        userId: userData.userId,
        name: userData.name,
        role: userData.role,
      };
      
      onlineUsers.push(newUser);
      socket.join('wedding-room');
      
      console.log(`👤 User joined room: ${userData.name} (${userData.role})`);
      
      // Broadcast updated online list
      io.to('wedding-room').emit('online-users', onlineUsers);
    });

    // Cursor movement for live presence
    socket.on('cursor-move', (position: { x: number; y: number; name: string; color: string }) => {
      socket.to('wedding-room').emit('cursor-update', {
        socketId: socket.id,
        ...position
      });
    });

    // Typing indicators
    socket.on('typing-start', (data: { name: string; taskName: string }) => {
      socket.to('wedding-room').emit('typing-update', {
        typing: true,
        name: data.name,
        taskName: data.taskName,
      });
    });

    socket.on('typing-stop', () => {
      socket.to('wedding-room').emit('typing-update', {
        typing: false,
      });
    });

    // Live Task and Budget Updates
    socket.on('task-update', (data: { action: string; taskName: string; user: string }) => {
      io.to('wedding-room').emit('live-update', {
        type: 'task',
        message: `📋 Task "${data.taskName}" was ${data.action} by ${data.user}`,
        timestamp: new Date().toISOString()
      });
    });

    socket.on('budget-update', (data: { category: string; amount: number; user: string }) => {
      io.to('wedding-room').emit('live-update', {
        type: 'budget',
        message: `💰 Budget for ${data.category} was updated to ₹${data.amount.toLocaleString()} by ${data.user}`,
        timestamp: new Date().toISOString()
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
      onlineUsers = onlineUsers.filter((u) => u.socketId !== socket.id);
      io.to('wedding-room').emit('online-users', onlineUsers);
    });
  });
}
