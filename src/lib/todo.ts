// A content value still waiting on real data: "TODO" or anything starting with it ("TODO@example.com").
// Absent optional fields are not TODOs; components just don't render them.
export const isTodo = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().startsWith('TODO')
