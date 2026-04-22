/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
export const seed = async (knex) => {
  // Deletes ALL existing entries
  await knex('refunds').del();
  await knex('payments').del();
  await knex('merchants').del();

  const [merchant] = await knex('merchants').insert([
    { id: '550e8400-e29b-41d4-a716-446655440000', name: 'Demo Merchant', status: 'active' }
  ]).returning('*');

  await knex('payments').insert([
    {
      id: '660e8400-e29b-41d4-a716-446655440001',
      merchantId: merchant.id,
      amount: 10000,
      currency: 'EUR',
      status: 'created',
      captureMode: 'manual'
    },
    {
      id: '660e8400-e29b-41d4-a716-446655440002',
      merchantId: merchant.id,
      amount: 5000,
      currency: 'USD',
      status: 'captured',
      captureMode: 'automatic'
    }
  ]);
};
