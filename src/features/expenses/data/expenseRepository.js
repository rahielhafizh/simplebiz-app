const createExpenseRepository = ({ documents }) => {
  const listPath = (userId) => `users/${userId}/expenses`;
  const pathOf = (userId, expenseId) => `${listPath(userId)}/${expenseId}`;

  return {
    findBetween: async (userId, { from, to }) => (
      await documents.listBetween(listPath(userId), { field: 'date', from, to })).map(({ data }) => data),
    create: (userId, expense) => documents.set(pathOf(userId, expense.id), expense),
    update: (userId, expenseId, changes) => documents.update(pathOf(userId, expenseId), changes),
    remove: (userId, expenseId) => documents.remove(pathOf(userId, expenseId)),
  };
};

export default createExpenseRepository;
