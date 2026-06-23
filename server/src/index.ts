import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient, Role } from '@prisma/client';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'masdan_super_secret_key_123!';

// Middleware
app.use(cors());
app.use(express.json());

// Routes
// 1. Register User
app.post('/api/auth/register', async (req: Request, res: Response): Promise<any> => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Semua field wajib diisi' });
    }

    // Check if email already exists
    const emailExists = await prisma.user.findUnique({
      where: { email },
    });
    if (emailExists) {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }

    // Check if username already exists
    const usernameExists = await prisma.user.findUnique({
      where: { username },
    });
    if (usernameExists) {
      return res.status(400).json({ message: 'Username sudah digunakan' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Determine role and approval status
    let userRole: Role = Role.USER;
    let approvedStatus = true;

    if (role === 'COLLABORATOR') {
      userRole = Role.COLLABORATOR;
      approvedStatus = false; // Collaborators must be approved by admin
    } else if (role === 'SUPERADMIN') {
      userRole = Role.SUPERADMIN;
      approvedStatus = false; // Admin also starts unapproved or pending configuration
    }

    // Create user in Neon PostgreSQL
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role: userRole,
        isApproved: approvedStatus,
      },
    });

    // Return success
    return res.status(201).json({
      message: 'Registrasi berhasil',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

// 2. Login User
app.post('/api/auth/login', async (req: Request, res: Response): Promise<any> => {
  try {
    const { identity, password } = req.body; // identity can be email or username

    if (!identity || !password) {
      return res.status(400).json({ message: 'Identity dan password wajib diisi' });
    }

    // Find user by email or username
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identity },
          { username: identity },
        ],
      },
    });

    if (!user) {
      return res.status(400).json({ message: 'Kredensial tidak valid' });
    }

    // Check password
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(400).json({ message: 'Kredensial tidak valid' });
    }

    // Sign JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Return token and user info
    return res.status(200).json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

// 3. Get Current User Profile (Token validation)
app.get('/api/auth/me', async (req: Request, res: Response): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token tidak disediakan atau tidak valid' });
    }

    const token = authHeader.split(' ')[1];
    
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; username: string; email: string };
    
    // Fetch fresh user data
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isApproved: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(401).json({ message: 'Token kedaluwarsa atau tidak valid' });
  }
});

// 4. Get All Plants (with optional search query)
app.get('/api/plants', async (req: Request, res: Response): Promise<any> => {
  try {
    const { search } = req.query;
    
    let whereClause = {};
    if (search) {
      const searchStr = String(search);
      whereClause = {
        OR: [
          { name: { contains: searchStr, mode: 'insensitive' } },
          { category: { contains: searchStr, mode: 'insensitive' } },
          { description: { contains: searchStr, mode: 'insensitive' } },
        ],
      };
    }

    const plants = await prisma.plant.findMany({
      where: whereClause,
      include: {
        creator: {
          select: {
            username: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.status(200).json({ plants });
  } catch (error) {
    console.error('Get plants error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data tanaman' });
  }
});

// 5. Create New Plant (Collaborator only)
app.post('/api/plants', async (req: Request, res: Response): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token otentikasi tidak disediakan' });
    }

    const token = authHeader.split(' ')[1];
    
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; username: string; email: string };
    
    // Fetch user and check role
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
    }

    // Only approved COLLABORATOR or SUPERADMIN can upload
    if (user.role !== Role.COLLABORATOR && user.role !== Role.SUPERADMIN) {
      return res.status(403).json({ message: 'Hanya kolaborator atau admin yang dapat mengunggah tanaman' });
    }

    if (!user.isApproved) {
      return res.status(403).json({ message: 'Akun kolaborator Anda belum disetujui oleh admin' });
    }

    const { name, category, description, photoUrl } = req.body;

    if (!name || !description) {
      return res.status(400).json({ message: 'Nama dan deskripsi tanaman wajib diisi' });
    }

    // Create plant record
    const plant = await prisma.plant.create({
      data: {
        name,
        category: category || 'Umum',
        description,
        photoUrl: photoUrl || 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=600&q=80',
        creatorId: user.id,
      },
      include: {
        creator: {
          select: {
            username: true,
            role: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: 'Tanaman berhasil ditambahkan',
      plant,
    });
  } catch (error) {
    console.error('Create plant error:', error);
    return res.status(401).json({ message: 'Token kedaluwarsa atau tidak valid' });
  }
});

// Start Server
app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Backend server is running on http://0.0.0.0:${PORT}`);
});
