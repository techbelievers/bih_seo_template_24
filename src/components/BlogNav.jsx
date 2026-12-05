import Navbar from "./Navbar";
import FixedNavSpacer from "./FixedNavSpacer";

/** The site's navbar on blog pages, so posts carry the same header as "/". */
export default function BlogNav() {
  return (
    <>
      <Navbar />
      <FixedNavSpacer />
    </>
  );
}
