
const { createLogger, format, transports } = require('winston');
const path = require('path');

const { combine, timestamp, printf, colorize, align } = format;

const logFormat = printf(({ level, message, timestamp, stack }) => {
    return `${timestamp} [${level}]: ${message}${stack ? `\n${stack}` : ''}`;
});

const logger = createLogger({
    level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
    format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        logFormat
    ),
    transports: [
        new transports.File({
            filename: path.join(__dirname, '../logs/error.log'),
            level: 'error',
            maxsize: 5 * 1024 * 1024, // 5MB
            maxFiles: 5,
            tailable: true
        }),
        new transports.File({
            filename: path.join(__dirname, '../logs/access.log'),
            level: 'info', // For general info and access logs
            maxsize: 10 * 1024 * 1024, // 10MB
            maxFiles: 10,
            tailable: true
        }),
    ],
    exceptionHandlers: [
        new transports.File({
            filename: path.join(__dirname, '../logs/exceptions.log'),
            maxsize: 5 * 1024 * 1024,
            maxFiles: 5
        })
    ],
    rejectionHandlers: [
        new transports.File({
            filename: path.join(__dirname, '../logs/rejections.log'),
            maxsize: 5 * 1024 * 1024,
            maxFiles: 5
        })
    ],
});

// If we're not in production then log to the `console` with colors
if (process.env.NODE_ENV !== 'production') {
    logger.add(new transports.Console({
        format: combine(
            colorize({ all: true }),
            align(),
            logFormat
        )
    }));
}

module.exports = logger;