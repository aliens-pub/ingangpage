import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer } from "ws";
import { storage } from "./storage";
import { insertLectureGroupSchema } from "@shared/schema";
import { z } from "zod";

// WebSocket connection store
const wsConnections = new Set<any>();

export async function registerRoutes(app: Express): Promise<Server> {
  const server = createServer(app);
  
  // Setup WebSocket server on a different path to avoid conflicts with Vite's HMR
  const wss = new WebSocketServer({ server, path: '/ws' });
  
  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    wsConnections.add(ws);
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Broadcast to all connected clients except sender
        wsConnections.forEach(client => {
          if (client !== ws && client.readyState === 1) { // WebSocket.OPEN = 1
            client.send(JSON.stringify(data));
          }
        });
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      wsConnections.delete(ws);
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      wsConnections.delete(ws);
    });
  });
  
  // Get all lecture groups
  app.get("/api/lecture-groups", async (req, res) => {
    try {
      const groups = await storage.getLectureGroups();
      res.json(groups);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch lecture groups" });
    }
  });

  // Get a single lecture group
  app.get("/api/lecture-groups/:id", async (req, res) => {
    try {
      const group = await storage.getLectureGroup(req.params.id);
      if (!group) {
        return res.status(404).json({ message: "Lecture group not found" });
      }
      res.json(group);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch lecture group" });
    }
  });

  // Create a new lecture group
  app.post("/api/lecture-groups", async (req, res) => {
    try {
      const validatedData = insertLectureGroupSchema.parse(req.body);
      const group = await storage.createLectureGroup(validatedData);
      res.status(201).json(group);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create lecture group" });
    }
  });

  // Update a lecture group
  app.patch("/api/lecture-groups/:id", async (req, res) => {
    try {
      const validatedData = insertLectureGroupSchema.partial().parse(req.body);
      const group = await storage.updateLectureGroup(req.params.id, validatedData);
      if (!group) {
        return res.status(404).json({ message: "Lecture group not found" });
      }
      res.json(group);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to update lecture group" });
    }
  });

  // Delete a lecture group
  app.delete("/api/lecture-groups/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteLectureGroup(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Lecture group not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete lecture group" });
    }
  });

  return server;
}
