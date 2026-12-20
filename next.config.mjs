const basePath = process.env.NODE_ENV === "production" ? "/anupam-portfolio" : "";

export default {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
};
