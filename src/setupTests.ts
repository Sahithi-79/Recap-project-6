import "@testing-library/jest-dom/vitest";

// jsdom keeps localStorage for a whole test file: start every test without saved data
afterEach(() => {
  localStorage.clear();
});
