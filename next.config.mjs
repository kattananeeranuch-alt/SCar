/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // เปิดเว็บจากมือถือผ่าน Wi-Fi เดียวกันตอน dev (ใส่ IP เครื่องคอมของคุณ)
  allowedDevOrigins: ['192.168.1.125'],
};
export default nextConfig;
