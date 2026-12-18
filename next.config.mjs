export default {
  experimental: { cpus: 3 },
  distDir: process.env.PORTFOLIO_DEV ? ".preview" : ".next",
};
