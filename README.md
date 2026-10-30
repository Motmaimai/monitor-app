# Monitor Server - Enterprise Monitoring Platform

> Professional README generated from the provided API routes.

## Overview

Monitor Server is an enterprise infrastructure monitoring platform built with Node.js, Express, Electron and React.

### Core Modules

- Device
- Device Process
- Device History
- Switch (SNMP)
- UPS
- UPS Event Log
- UPS History
- UPS Notification
- Server
- Server Process
- NVR
- Hub
- Part
- Map
- Software Check
- Alert
- Table History
- Database History
- Database Info
- Common Utilities

## Architecture

```text
Electron Client
      │
React Dashboard
      │
 REST API (Express)
      │
 ├── MongoDB
 ├── SNMP Devices
 ├── Servers
 ├── UPS
 ├── Switches
 └── NVR
```

## Tech Stack

- Node.js 20
- Express.js
- React
- Electron
- MongoDB

## Development

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

```bash
cd client-monitor
npm run start:electron
```

```bash
cd server-agent        # thay cho server-monitor + get-cpuInfo
npm install
npm start              # giao diện Electron (tray)
npm run headless       # hoặc chạy nền không giao diện / PM2: npm run pm2
```

Chi tiết: [server-agent/README.md](server-agent/README.md)

## Project Structure

```text
monitor-app/
├── backend/
├── frontend/
├── client-monitor/
├── server-agent/      # agent gộp (Electron + headless)
├── server-monitor/    # bản cũ, giữ lại để chuyển đổi dần
├── get-cpuInfo/       # bản cũ, giữ lại để chuyển đổi dần
└── mockup_html/
```

## API Resources

| Resource | Features |
|---|---|
| Device | CRUD, Ping, Count Part |
| Device Process | CRUD |
| Device History | CRUD |
| Switch | CRUD, SNMP, Ping, Find IP |
| UPS | CRUD, SNMP, HTML Login, Ping |
| Server | CRUD, Ping, Process |
| NVR | CRUD, Channels, Logs |
| Hub | CRUD, Ping |
| Part | CRUD |
| Map | CRUD, Upload |
| Software Check | CRUD |
| Alert | CRUD |
| Table History | Capacity Monitor |
| Database History | History |
| Database Info | CRUD |
| Common | Ping IP |

## Permission Model

- create
- read
- update
- delete

## Monitoring Features

- Real-time Monitoring
- SNMP Monitoring
- Device Ping
- Server Process Monitoring
- UPS Monitoring
- Network Topology
- Database Capacity
- Alert Management
- File Upload
- PDF Generation

## Screenshots

Replace with images from ./doc/images

- Dashboard
- Network Map
- Device Monitor
- UPS Monitor
- Server Monitor
- Database History

## Roadmap

- Metrics Dashboard
- Notification Center
- Grafana Integration
- Prometheus Exporter
- Docker Deployment

## License

Internal Enterprise Project.

