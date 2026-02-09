
import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const socket = io('http://localhost:3001');

interface Message {
  room: string;
  author: string;
  message: string;
  time: string;
}

const Chat: React.FC = () => {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");
  const [messageList, setMessageList] = useState<Message[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const joinRoom = () => {
    if (username !== "" && room !== "") {
      socket.emit("join_room", room);
      setShowChat(true);
    }
  };

  const sendMessage = async () => {
    if (currentMessage !== "") {
      const now = new Date();
      const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

      const messageData: Message = {
        room: room,
        author: username,
        message: currentMessage,
        time: time,
      };

      await socket.emit("send_message", messageData);
      setMessageList((list) => [...list, messageData]);
      setCurrentMessage("");
    }
  };

  useEffect(() => {
    const receiveMessage = (data: Message) => {
      setMessageList((list) => [...list, data]);
    };
    socket.on("receive_message", receiveMessage);

    return () => {
      socket.off("receive_message", receiveMessage);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messageList]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-4 bg-muted/30">
      {!showChat ? (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Join Chat</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Username</label>
              <Input
                placeholder="John Doe..."
                onChange={(event) => setUsername(event.target.value)}
                onKeyPress={(event) => event.key === "Enter" && joinRoom()}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Room ID</label>
              <Input
                placeholder="Room..."
                onChange={(event) => setRoom(event.target.value)}
                onKeyPress={(event) => event.key === "Enter" && joinRoom()}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={joinRoom}>Join A Room</Button>
          </CardFooter>
        </Card>
      ) : (
        <Card className="w-full max-w-2xl h-[600px] flex flex-col shadow-lg">
          <CardHeader className="border-b bg-primary/5">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                <span>Live Chat: {room}</span>
              </div>
              <span className="text-sm font-normal text-muted-foreground">Logged in as: {username}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden p-0">
            <ScrollArea className="h-full p-4">
              <div className="flex flex-col gap-4">
                {messageList.map((messageContent, index) => (
                  <div
                    key={index}
                    className={`flex items-end gap-2 ${username === messageContent.author ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{messageContent.author[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className={`flex flex-col max-w-[80%] ${username === messageContent.author ? "items-end" : "items-start"}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-muted-foreground">{messageContent.author}</span>
                        <span className="text-[10px] text-muted-foreground/70">{messageContent.time}</span>
                      </div>
                      <div
                        className={`px-4 py-2 rounded-2xl text-sm shadow-sm ${
                          username === messageContent.author
                            ? "bg-primary text-primary-foreground rounded-br-none"
                            : "bg-secondary text-secondary-foreground rounded-bl-none"
                        }`}
                      >
                        {messageContent.message}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>
          </CardContent>
          <CardFooter className="border-t p-4 bg-muted/10">
            <div className="flex w-full items-center gap-2">
              <Input
                placeholder="Type your message..."
                value={currentMessage}
                onChange={(event) => setCurrentMessage(event.target.value)}
                onKeyPress={(event) => event.key === "Enter" && sendMessage()}
                className="flex-1"
              />
              <Button size="icon" onClick={sendMessage}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};

export default Chat;
