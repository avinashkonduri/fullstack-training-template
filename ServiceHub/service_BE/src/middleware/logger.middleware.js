import fs from 'node:fs';
import path from 'node:path';

// Define log directory and file path
const logDirectory = path.join(process.cwd(), 'logs');
const logFile = path.join(logDirectory, 'access.log');

// Create logs directory if it does not exist
fs.mkdirSync(logDirectory, { recursive: true });

const loggerMiddleware = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const timestamp = new Date().toISOString();

    const logMessage =
      `[${timestamp}] ${req.method} ${req.originalUrl} ` +
      `- ${res.statusCode} - ${duration}ms\n`;

    // Display log in console
    console.log(logMessage.trim());

    // Append log to text file
    fs.appendFile(logFile, logMessage, 'utf8', (err) => {
      if (err) {
        console.error('Error writing log:', err.message);
      }
    });
  });

  next();
};

export default loggerMiddleware;

// const loggerMiddleware = (req, res, next) => {
//   const startTime = Date.now();

//   res.on('finish', () => {
//     const duration = Date.now() - startTime;

//     console.log(
//       `${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`
//     );
//   });

//   next();
// };

// export default loggerMiddleware;