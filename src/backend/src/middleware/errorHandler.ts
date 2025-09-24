import { Request, Response, NextFunction } from 'express'

interface Error {
  name?: string
  message?: string
  stack?: string
  statusCode?: number
  code?: number
  keyValue?: any
  errors?: any
}

export const errorHandler = (error: Error, req: Request, res: Response, next: NextFunction) => {
  let message = error.message || 'Server Error'
  let statusCode = error.statusCode || 500

  console.error('Error:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  })

  // Mongoose bad ObjectId
  if (error.name === 'CastError') {
    message = 'Resource not found'
    statusCode = 404
  }

  // Mongoose duplicate key
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0]
    message = field ? `${field} already exists` : 'Duplicate field value'
    statusCode = 400
  }

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors || {}).map((val: any) => val.message)
    message = errors.join(', ')
    statusCode = 400
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    message = 'Invalid token'
    statusCode = 401
  }

  if (error.name === 'TokenExpiredError') {
    message = 'Token expired'
    statusCode = 401
  }

  // Multer errors
  if (error.message?.includes('File too large')) {
    message = 'File size too large'
    statusCode = 400
  }

  if (error.message?.includes('Unexpected field')) {
    message = 'Invalid file field'
    statusCode = 400
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  })
}