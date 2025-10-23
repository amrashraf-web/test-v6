
const express = require('express');

const promClient = require('prom-client');


const winston = require('winston');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.Console({
            format: winston.format.simple(),
        }),
    ],
});


const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());


// Prometheus metrics
const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

const httpRequestCounter = new promClient.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status'],
    registers: [register],
});

app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
});


// Health check endpoint
app.get('/health', (req, res) => {
    
    httpRequestCounter.inc({ method: 'GET', route: '/health', status: 200 });
    
    
    logger.info('Health check called');
    
    res.json({
        status: 'UP',
        service: 'test-v6',
        timestamp: new Date().toISOString(),
        nodeVersion: process.version,
    });
});

// Service info endpoint
app.get('/api/info', (req, res) => {
    
    httpRequestCounter.inc({ method: 'GET', route: '/api/info', status: 200 });
    
    
    logger.info('Info endpoint called');
    
    res.json({
        name: 'test-v6',
        description: 'A new Node.js microservice',
        version: '1.0.0',
        nodeVersion: '20',
        framework: 'express',
        packageManager: 'npm',
        owner: 'user:default/amrashraf-web',
    });
});

// Root endpoint
app.get('/', (req, res) => {
    
    httpRequestCounter.inc({ method: 'GET', route: '/', status: 200 });
    
    res.json({
        message: 'Welcome to test-v6',
        endpoints: {
            health: '/health',
            info: '/api/info',
    metrics: '/metrics'
    },
  });
});

// Start server
app.listen(PORT, () => {
    
    logger.info(`test-v6 is running on port ${PORT}`);
    
});

