import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // 에러 메시지·라우팅 상태·빌드 상태를 보여주는 도구(숨기고 싶으면 false)
  devIndicators: false, 
  images: {
  remotePatterns: [
    { protocol: 'http',  hostname: '**' },
    { protocol: 'https', hostname: '**' },
  ],
},

};

export default nextConfig;
