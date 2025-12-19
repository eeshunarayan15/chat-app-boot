# WebSocket Chat Application

A real-time chat application built with Spring Boot WebSocket backend and React TypeScript frontend, featuring room-based public chat and private messaging capabilities.

## 🏗️ Architecture

### Backend (Spring Boot)
- **Framework**: Spring Boot 4.0.0
- **Java Version**: 25
- **WebSocket**: STOMP over SockJS
- **Build Tool**: Gradle

### Frontend (React)
- **Framework**: React 19.2.0
- **Language**: TypeScript
- **Build Tool**: Vite 6.0.0
- **WebSocket Client**: @stomp/stompjs + sockjs-client

## 📋 Features

- ✅ Real-time bidirectional communication
- ✅ Room-based public chat
- ✅ Private messaging between users
- ✅ User identification system
- ✅ Timestamp for messages
- ✅ Auto-reconnection on disconnect
- ✅ CORS enabled for cross-origin requests

## 🚀 Quick Start

### Prerequisites

- Java 25 or higher
- Node.js 18+ and npm
- Git

### Backend Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd socketservice
```

2. **Build the project**
```bash
./gradlew build
```

3. **Run the application**
```bash
./gradlew bootRun
```

The backend server will start at `http://localhost:8080`

### Frontend Setup

1. **Navigate to the frontend directory**
```bash
cd ChatApp
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

The frontend will start at `http://localhost:5173`

## 📡 WebSocket Endpoints

### Connection Endpoint
```
ws://localhost:8080/ws
```

### Message Mappings

#### 1. Ping Test
- **Destination**: `/app/ping`
- **Subscribe**: `/topic/ping`
- **Request**:
```json
{
  "data": "string"
}
```
- **Response**:
```json
{
  "data": "Recived"
}
```

#### 2. Room Chat (Public)
- **Destination**: `/app/chat/{room}`
- **Subscribe**: `/topic/message/{room}`
- **Request**:
```json
{
  "name": "string",
  "message": "string"
}
```
- **Response**:
```json
{
  "name": "string",
  "message": "string",
  "timeStamp": "2025-12-19T10:30:00"
}
```

#### 3. Private Chat
- **Destination**: `/app/privateChat/{room}/{userId}`
- **Subscribe**: `/user/queue/privateMessage/{room}`
- **Request**:
```json
{
  "name": "string",
  "message": "string"
}
```
- **Response**:
```json
{
  "name": "string",
  "message": "string",
  "timeStamp": "2025-12-19T10:30:00"
}
```

## 🛠️ Configuration

### Backend Configuration

**application.properties** (`socketservice/src/main/resources/application.properties`):
```properties
spring.application.name=socketservice
server.port=8080

# WebSocket Configuration
spring.websocket.allowedOrigins=*
```

### Frontend Configuration

**WebSocket Connection** (`ChatApp/src/services/service.ts`):
```typescript
const WS_URL = "http://localhost:8080/ws";
```

## 🔒 Production Deployment

### Backend Production Setup

1. **Update CORS Configuration**
```java
// WebSocketConfig.java
@Override
public void registerStompEndpoints(StompEndpointRegistry registry){
    registry.addEndpoint("/ws")
            .setAllowedOriginPatterns("https://yourdomain.com")
            .withSockJS();
}
```

2. **Enable Security (Add Spring Security)**
```gradle
// build.gradle
implementation 'org.springframework.boot:spring-boot-starter-security'
```

3. **Configure SSL/TLS**
```properties
# application.properties
server.ssl.key-store=classpath:keystore.p12
server.ssl.key-store-password=your-password
server.ssl.key-store-type=PKCS12
server.ssl.key-alias=tomcat
```

4. **Build for Production**
```bash
./gradlew clean build
java -jar build/libs/socketservice-0.0.1-SNAPSHOT.jar
```

### Frontend Production Setup

1. **Update API URL**
```typescript
// service.ts
const WS_URL = process.env.VITE_WS_URL || "https://api.yourdomain.com/ws";
```

2. **Create Environment File**
```bash
# .env.production
VITE_WS_URL=https://api.yourdomain.com/ws
```

3. **Build for Production**
```bash
npm run build
```

4. **Serve Built Files**
```bash
# The build output will be in the 'dist' folder
# Deploy to Nginx, Apache, or any static hosting service
```

### Nginx Configuration Example

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        root /var/www/chatapp/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend WebSocket Proxy
    location /ws {
        proxy_pass http://localhost:8080/ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 🐳 Docker Deployment

### Backend Dockerfile

```dockerfile
FROM eclipse-temurin:25-jdk-alpine
WORKDIR /app
COPY build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Frontend Dockerfile

```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  backend:
    build: ./socketservice
    ports:
      - "8080:8080"
    environment:
      - SPRING_PROFILES_ACTIVE=prod
    networks:
      - chatapp-network

  frontend:
    build: ./ChatApp
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - chatapp-network

networks:
  chatapp-network:
    driver: bridge
```

## 📊 Monitoring & Logging

### Spring Boot Actuator (Add to build.gradle)

```gradle
implementation 'org.springframework.boot:spring-boot-starter-actuator'
```

### Enable Actuator Endpoints

```properties
management.endpoints.web.exposure.include=health,info,metrics
management.endpoint.health.show-details=always
```

### Logging Configuration

```properties
logging.level.root=INFO
logging.level.com.client.socketservice=DEBUG
logging.file.name=logs/application.log
logging.pattern.console=%d{yyyy-MM-dd HH:mm:ss} - %msg%n
```

## 🧪 Testing

### Backend Tests

```bash
cd socketservice
./gradlew test
```

### Frontend Tests

```bash
cd ChatApp
npm run test
```

### Load Testing (WebSocket)

Use tools like:
- **Artillery**: For WebSocket load testing
- **JMeter**: With WebSocket plugin
- **K6**: For modern load testing

## 🔧 Troubleshooting

### Common Issues

1. **Connection Refused**
   - Ensure backend is running on port 8080
   - Check CORS configuration
   - Verify firewall settings

2. **Messages Not Received**
   - Verify subscription topics match
   - Check browser console for errors
   - Ensure room IDs match between sender and receiver

3. **Private Messages Not Working**
   - Verify userId is set correctly
   - Check subscription path includes room ID
   - Ensure backend is using `convertAndSendToUser`

## 📝 API Documentation

For detailed API documentation, visit:
```
http://localhost:8080/swagger-ui.html
```

(Requires Springdoc OpenAPI dependency)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- Spring Boot team for excellent WebSocket support
- React community for modern frontend tools
- STOMP protocol specification

## 📞 Support

For support, email support@yourdomain.com or open an issue in the repository.

---

**Built with ❤️ using Spring Boot and React**