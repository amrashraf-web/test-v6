# test-v6

A new Node.js microservice

## Technical Stack

- **Node.js Version:** 20
- **Framework:** express
- **Package Manager:** npm

## Features

- ✅ CI/CD Pipeline
- ✅ Prometheus Monitoring
- ✅ Structured Logging (Winston)


## Owner
user:default/amrashraf-web

## Getting Started

### Prerequisites
- Node.js 20+
- npm

### Installation
```bash
# Install dependencies
npm install


```

### Running the service

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

### API Endpoints

- `GET /` - Welcome message
- `GET /health` - Health check endpoint
- `GET /api/info` - Service information
- `GET /metrics` - Prometheus metrics

### Testing
```bash
npm test
```

### Docker
```bash
# Build image
docker build -t test-v6:latest .

# Run container
docker run -p 3000:3000 test-v6:latest
```

## Project Structure
```
test-v6/
├── src/
│   └── index.js        # Main application file
├── package.json
├── README.md
├── Dockerfile
└── catalog-info.yaml   # Backstage catalog definition
```

## Development

This service was created using Backstage Software Template.

Framework: **express**
- Express is a minimal and flexible Node.js web application framework

## License
MIT