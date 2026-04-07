const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/prisma');
const categoryService = require('./categoryService');

const JWT_SECRET = process.env.JWT_SECRET || 'fintrack_secret';

const register = async (name, email, password) => {
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword
        }
    });

    // Seed default categories and subcategories
    await categoryService.seedDefaultCategories(user.id);

    return user;
};

const login = async (email, password) => {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        throw new Error('User not found');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throw new Error('Invalid credentials');
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' });

    return { user: { id: user.id, name: user.name, email: user.email }, token };
};

module.exports = { register, login };
