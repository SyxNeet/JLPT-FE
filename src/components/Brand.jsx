import React from "react";
import Link from "next/link";
import { Stack } from "rsuite";
import Image from "next/image";

const Brand = (props) => {
  return (
    <Stack className="brand" {...props} as={Link} href="/">
      <Image
        src="/images/logo-jlpt.png"
        alt="JLPT logo"
        width={128}
        height={128}
      />
      {/* <span style={{ marginLeft: 14 }}>JLPT</span> */}
    </Stack>
  );
};

export default Brand;
