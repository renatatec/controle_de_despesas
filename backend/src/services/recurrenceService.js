const prisma = require('../prisma/prisma');

const createRecurrence = async (userId, data) => {
    const { description, amount, type, category_id, subcategory_id, frequency } = data;

    // Create the recurrence
    const recurrence = await prisma.recurrence.create({
        data: {
            description,
            amount,
            type,
            category_id,
            subcategory_id,
            user_id: userId,
            frequency: frequency || 'MONTHLY'
        }
    });

    // Optionally create the first transaction immediately? 
    // Usually, yes, if the start date is now.
    // For simplicity, we'll let the processing logic handle it or create one now.
    return recurrence;
};

const listRecurrences = async (userId) => {
    return await prisma.recurrence.findMany({
        where: { user_id: userId },
        include: {
            category: true,
            subcategory: true
        }
    });
};

const stopRecurrence = async (userId, id) => {
    const recurrence = await prisma.recurrence.findFirst({
        where: { id, user_id: userId }
    });

    if (!recurrence) throw new Error('Recurrence not found');

    return await prisma.recurrence.update({
        where: { id },
        data: { is_active: false }
    });
};

const processRecurrences = async (userId) => {
    const activeRecurrences = await prisma.recurrence.findMany({
        where: { user_id: userId, is_active: true }
    });

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    for (const rec of activeRecurrences) {
        // Simple logic for MONTHLY:
        // If last_generated is not this month/year, create one.
        const lastGen = rec.last_generated ? new Date(rec.last_generated) : null;
        const needsGeneration = !lastGen ||
            (lastGen.getMonth() !== currentMonth || lastGen.getFullYear() !== currentYear);

        if (needsGeneration) {
            await prisma.$transaction(async (tx) => {
                // Create transaction
                await tx.transaction.create({
                    data: {
                        description: `${rec.description} (Recorrente)`,
                        amount: rec.amount,
                        type: rec.type,
                        date: now,
                        category_id: rec.category_id,
                        subcategory_id: rec.subcategory_id,
                        user_id: userId,
                        recurrence_id: rec.id
                    }
                });

                // Update last_generated
                await tx.recurrence.update({
                    where: { id: rec.id },
                    data: { last_generated: now }
                });
            });
        }
    }
};

module.exports = { createRecurrence, listRecurrences, stopRecurrence, processRecurrences };
