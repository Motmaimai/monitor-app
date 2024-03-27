
# Monitor Server - UPS 

Is a project to monitor server status - ups

## Development

Run the project on the development environment
- Nodejs Version 20

```bash
	cd backend
	npm run dev
```

```bash
	cd frontend
	npm run dev
```

```bash
	cd client-monitor
	npm run start:electron
```

```bash
	cd server-monitor
	npm run start
```

Struct project

```bash
	monitor-app
		backend
			
		client-monitor
		
		frontend
		
		mockup_html

		server-monitor
```

Run the project on the production environment
Run backend server
```bash
	run file backend\StartServer.bat
```
Run frontend server
```bash
	npm run build
	go
	run file frontend\StartFontEnd.bat
```