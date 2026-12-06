import { useState } from "react";
import { Pagination } from "@mitena-ui/react";

export default function Example() {
  const [page, setPage] = useState(4);
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />;
}
