export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('id');
    if (!user_id) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }
    await pool.query('DELETE FROM Users WHERE user_id = ?', [user_id]);
    return NextResponse.json({ message: 'User deleted' });
  } catch (error) {
    console.error('DELETE /api/users error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
import { hashPassword } from '@/lib/auth';

export async function PUT(request) {
  try {
    const body = await request.json();
    const { user_id, name, email, phone, role_id, address, city, password } = body;
    if (!user_id) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    // Build update fields
    const fields = [];
    const values = [];
    if (name) { fields.push('name = ?'); values.push(name); }
    if (email) { fields.push('email = ?'); values.push(email); }
    if (phone) { fields.push('phone = ?'); values.push(phone); }
    if (role_id) { fields.push('role_id = ?'); values.push(role_id); }
    if (address) { fields.push('address = ?'); values.push(address); }
    if (city) { fields.push('city = ?'); values.push(city); }
    if (password) {
      const password_hash = await hashPassword(password);
      fields.push('password_hash = ?');
      values.push(password_hash);
    }
    if (fields.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }
    values.push(user_id);
    const sql = `UPDATE Users SET ${fields.join(', ')} WHERE user_id = ?`;
    await pool.query(sql, values);
    return NextResponse.json({ message: 'User updated' });
  } catch (error) {
    console.error('PUT /api/users error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
import pool from '@/lib/db';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function GET(request) {
  try {
    // Require a valid token for this endpoint
    const tokenCookie = request.cookies.get && request.cookies.get('token');
    const token = tokenCookie && tokenCookie.value ? tokenCookie.value : tokenCookie || null;
    const payload = token ? verifyToken(token) : null;
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [rows] = await pool.query(`
      SELECT u.user_id, u.name, u.email, u.phone, u.city, r.role_name
      FROM Users u
      LEFT JOIN User_Roles r ON u.role_id = r.role_id
      ORDER BY u.user_id DESC
    `);

    return NextResponse.json({ data: rows });
  } catch (error) {
    console.error('GET /api/users error:', error);
    return NextResponse.json(
      { data: [], error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

