import { NextResponse } from 'next/server'

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status })
}

export function created<T>(data: T): NextResponse {
  return NextResponse.json({ success: true, data }, { status: 201 })
}

export function badRequest(error: string): NextResponse {
  return NextResponse.json({ success: false, error }, { status: 400 })
}

export function unauthorized(error = 'Unauthorized'): NextResponse {
  return NextResponse.json({ success: false, error }, { status: 401 })
}

export function notFound(error = 'Not found'): NextResponse {
  return NextResponse.json({ success: false, error }, { status: 404 })
}

export function serverError(error: string): NextResponse {
  return NextResponse.json({ success: false, error }, { status: 500 })
}
