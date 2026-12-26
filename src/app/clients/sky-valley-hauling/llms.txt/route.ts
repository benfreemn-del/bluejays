import { LLMS, markdown } from "../llms";

export const dynamic = "force-static";
export const revalidate = 3600;

export const GET = () => markdown(LLMS);
