
const isProduction = process.env.NODE_ENV === "production";

const nextConfig = {
  output: "export",
  basePath: isProduction ? "/anupam-portfolio" : "",
  assetPrefix: isProduction
    ? "/anupam-portfolio/"
    : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

