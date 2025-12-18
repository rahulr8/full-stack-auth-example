import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  className?: string;
}

const Logo = ({ className }: LogoProps) => {
  return (
    <Link href="/" className="inline-block">
      <Image
        src="/kpisight-logo-white.svg"
        alt="KPI Sight Logo"
        width={142}
        height={30}
        className={className}
        priority
      />
    </Link>
  );
};

export default Logo;
