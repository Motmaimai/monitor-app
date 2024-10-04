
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

# Screenshots
## Monitor IT Room
![1](./doc/images/screencapture-100-100-155-1-3000-2024-07-15-10_50_55.png)
## Monitor Factory Layout Network
![2](./doc/images/screencapture-100-100-155-1-3000-network-2024-07-15-10_51_24.png)
## Monitor Device Network
![3](./doc/images/screencapture-100-100-155-1-3000-device-2024-07-15-10_51_35.png)
## List File Upload Capacity Tables In Database
![4](./doc/images/screencapture-100-100-155-1-3000-table-history-2024-10-04-08_36_16.png)
## History Checked Capacity Change Table In Database
![5](./doc/images/screencapture-100-100-155-1-3000-database-history-2024-10-04-08_37_08.png)